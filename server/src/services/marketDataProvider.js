/**
 * Extension point for live market data.
 *
 * Right now prices are entered manually (see pricesController.getPrices /
 * upsertPrice). Once you hand over your market-data API's details
 * (base URL, auth, and how it names contracts — IR/YT/ZN/IB/XT etc.),
 * fill in fetchLivePricesFromApi() below so it returns
 * { [prefix]: price } and wire it into a route (or a cron/setInterval
 * job) that calls upsertMany with source: "api". Nothing else in the
 * app needs to change — positionsService.computeUnrealized() already
 * treats manual and API-sourced prices identically.
 */
export async function fetchLivePricesFromApi(_settings) {
  throw new Error(
    "Live market data API isn't configured yet. Set it up in Settings once you have the API details, or enter prices manually for now."
  );
}
