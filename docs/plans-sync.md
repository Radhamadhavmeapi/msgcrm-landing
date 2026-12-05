# Auto-sync plan prices to msgcrm.in

When an admin saves a plan in **login.msgcrm.in/admin/plans**, the website's pricing updates by itself in about 1–2 minutes.

```
Admin saves a plan ──► backend calls GitHub ("plans-updated")
                         │
                         ▼
GitHub Action "Sync plans" (.github/workflows/sync-plans.yml)
  1. GET https://loginapi.msgcrm.in/api/public/plans
  2. checks the data, writes src/data/plans.json, commits it to main
  3. builds the site and pushes the "deploy" branch
                         │
                         ▼
Hostinger auto-deploys the "deploy" branch ──► msgcrm.in shows the new prices
```

The website side is done. The backend needs **two small pieces** (Part A and Part B below), plus one GitHub token (Part C).

Safety built in:
- If the endpoint is down or returns an error, the site keeps its current prices. Nothing breaks.
- If the data is invalid (for example, a missing or zero price), the Action fails with a clear error and the site keeps its current prices.
- The Action also runs once a day (02:00 IST) as a safety net, and you can run it by hand: GitHub → Actions → **Sync plans** → **Run workflow**.

---

## Part A: public plans endpoint

`GET https://loginapi.msgcrm.in/api/public/plans`

- No login needed. It's read by GitHub's servers, not browsers, so CORS is not needed.
- Return **only plans that are both "Active" and "Shown to customers"** (so the hidden "Master Admin Plan" never appears).
- `null` means unlimited (the admin form's empty fields).
- Prices are in rupees **before GST**, as plain numbers.

### Response format

```json
{
  "plans": [
    {
      "slug": "starter",
      "name": "Starter Plan",
      "price_monthly": 599,
      "price_yearly": 3999,
      "sort": 1,
      "limits": {
        "numbers": 2,
        "messages_per_month": 10000,
        "contacts": 10000,
        "storage_mb": 250,
        "team_members": 2,
        "campaigns_per_month": 100,
        "chatbot_flows": 10,
        "api_calls_per_month": 15000,
        "ai_tokens_per_month": null
      },
      "features": {
        "developer_api": true,
        "webhooks": true,
        "chatbot": true,
        "flow_builder": true,
        "ai_features": true,
        "group_tools": true,
        "white_label": false,
        "crm_pipeline": true
      }
    }
  ]
}
```

| Field | From the admin "Edit plan" form |
|---|---|
| `slug` | A stable id that doesn't change when the name is edited (e.g. `starter`, `premium`). The website uses it to attach its marketing text and the "Most popular" badge. If missing, it's made from the name. |
| `name` | Name ("Starter Plan"; the site drops the word "Plan") |
| `price_monthly` | Price (₹) |
| `price_yearly` | Yearly price (₹, optional), `null` if empty |
| `sort` | Display order (lowest first). Optional. |
| `limits.*` | WhatsApp numbers, Messages per month, Contacts, Media storage (MB), Team members, Campaigns per month, Chatbot flows, API calls per month, AI tokens per month |
| `features.*` | The Features checkboxes |

### Laravel example

Adjust the model and column names to match your `Plan` model.

```php
// routes/api.php
use App\Http\Controllers\PublicPlansController;
Route::get('/public/plans', PublicPlansController::class)->middleware('throttle:60,1');
```

```php
// app/Http/Controllers/PublicPlansController.php
namespace App\Http\Controllers;

use App\Models\Plan;

class PublicPlansController
{
    public function __invoke()
    {
        $plans = Plan::query()
            ->where('is_active', true)
            ->where('is_public', true)          // "Shown to customers"
            ->orderBy('price')
            ->get()
            ->values()
            ->map(fn (Plan $p, int $i) => [
                'slug'          => $p->slug ?? \Str::slug(preg_replace('/\s+plan$/i', '', $p->name)),
                'name'          => $p->name,
                'price_monthly' => (float) $p->price,
                'price_yearly'  => $p->yearly_price !== null ? (float) $p->yearly_price : null,
                'sort'          => $i + 1,
                'limits' => [
                    'numbers'             => $p->max_numbers,
                    'messages_per_month'  => $p->max_messages,
                    'contacts'            => $p->max_contacts,
                    'storage_mb'          => $p->max_storage_mb,
                    'team_members'        => $p->max_team_members,
                    'campaigns_per_month' => $p->max_campaigns,
                    'chatbot_flows'       => $p->max_flows,
                    'api_calls_per_month' => $p->max_api_calls,
                    'ai_tokens_per_month' => $p->max_ai_tokens,
                ],
                'features' => [
                    'developer_api' => (bool) $p->feature_api,
                    'webhooks'      => (bool) $p->feature_webhooks,
                    'chatbot'       => (bool) $p->feature_chatbot,
                    'flow_builder'  => (bool) $p->feature_flow_builder,
                    'ai_features'   => (bool) $p->feature_ai,
                    'group_tools'   => (bool) $p->feature_groups,
                    'white_label'   => (bool) $p->feature_white_label,
                    'crm_pipeline'  => (bool) $p->feature_crm,
                ],
            ]);

        return response()->json(['plans' => $plans])
            ->header('Cache-Control', 'public, max-age=60');
    }
}
```

Check it: `curl -s https://loginapi.msgcrm.in/api/public/plans`. The response should match the format above.

---

## Part B: tell GitHub when a plan changes

After a plan is **created, updated or deleted**, send this request (queued, so the admin page never waits for GitHub):

```
POST https://api.github.com/repos/Radhamadhavmeapi/msgcrm-landing/dispatches
Authorization: Bearer <GITHUB_DISPATCH_TOKEN>
Accept: application/vnd.github+json
X-GitHub-Api-Version: 2022-11-28

{"event_type": "plans-updated"}
```

GitHub answers **204 No Content** when it worked.

### Laravel example

```php
// .env
GITHUB_DISPATCH_TOKEN=github_pat_xxx        // from Part C, never commit it
GITHUB_DISPATCH_REPO=Radhamadhavmeapi/msgcrm-landing
```

```php
// config/services.php
'github_dispatch' => [
    'token' => env('GITHUB_DISPATCH_TOKEN'),
    'repo'  => env('GITHUB_DISPATCH_REPO', 'Radhamadhavmeapi/msgcrm-landing'),
],
```

```php
// app/Jobs/NotifyWebsitePlansChanged.php
namespace App\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

// Unique for 60 s: saving several plans in a row triggers one website rebuild, not many.
class NotifyWebsitePlansChanged implements ShouldQueue, ShouldBeUnique
{
    use Dispatchable, Queueable;

    public int $uniqueFor = 60;
    public int $tries = 3;
    public array $backoff = [30, 120];

    public function handle(): void
    {
        $token = config('services.github_dispatch.token');
        if (! $token) return;

        $res = Http::withToken($token)
            ->acceptJson()
            ->withHeaders(['X-GitHub-Api-Version' => '2022-11-28'])
            ->post('https://api.github.com/repos/'.config('services.github_dispatch.repo').'/dispatches', [
                'event_type' => 'plans-updated',
            ]);

        if ($res->status() !== 204) {
            Log::warning('Website plans sync trigger failed', ['status' => $res->status(), 'body' => $res->body()]);
            $res->throw();
        }
    }
}
```

```php
// app/Models/Plan.php
protected static function booted(): void
{
    $notify = fn () => \App\Jobs\NotifyWebsitePlansChanged::dispatch()->delay(now()->addSeconds(20))->afterCommit();
    static::saved($notify);
    static::deleted($notify);
}
```

Your queue worker must be running (it already is if other queued jobs work). Without a queue, use `dispatchSync()` instead, but then the admin "Save" waits about 1 second for GitHub.

---

## Part C: create the GitHub token (you do this, once)

1. GitHub → your profile picture → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. Fill in:
   - **Name:** `msgcrm plans sync`
   - **Expiration:** 1 year (put a reminder in your calendar to renew it)
   - **Resource owner:** Radhamadhavmeapi
   - **Repository access:** *Only select repositories* → `msgcrm-landing`
   - **Permissions → Repository permissions → Contents:** **Read and write** (this is what allows the "dispatch" call). Leave everything else at "No access".
3. **Generate token**, copy it, and put it in the backend's `.env` as `GITHUB_DISPATCH_TOKEN`. Don't paste it anywhere else.

---

## Test it end to end

1. `curl -s https://loginapi.msgcrm.in/api/public/plans` returns your plans in the format above.
2. In the admin panel, change a plan (for example, a yearly price), then **Save**.
3. GitHub → `msgcrm-landing` → **Actions**: a **Sync plans** run starts within about 30 seconds and finishes green.
4. About 1–2 minutes later, msgcrm.in/pricing shows the new price.
5. Change it back and save again.

If the Action doesn't start, check the backend log for "Website plans sync trigger failed". A 401 or 403 means the token is wrong, expired or missing the Contents permission.

## Notes

- Website-only text (each plan's short description and the "Most popular" badge) lives in `src/config.ts` → `PLAN_EXTRAS`, keyed by `slug`. If you add a **new** plan, it shows up automatically. Ask for its description to be added there, otherwise the description line is empty.
- To refresh by hand on your computer: `npm run sync:plans`, then deploy as usual.
- The partner plans on /partners still come from `src/data/partners.ts`. The same approach can sync them from `GET /api/public/partner-plans` later.
