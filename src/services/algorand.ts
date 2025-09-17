import algosdk from "algosdk";

// ---------------------------
// TestNet public node (no API key needed)
const ALGOD_SERVER = "https://node.testnet.algoexplorerapi.io";
const ALGOD_PORT = ""; // empty string
const ALGOD_TOKEN = ""; // public node doesn't need token

export const APP_ID = 1006; // Your deployed contract App ID

export const algodClient = new algosdk.Algodv2(ALGOD_TOKEN, ALGOD_SERVER, ALGOD_PORT);

// ---------------------------
// Fetch global state of app
// ---------------------------
export async function getAppGlobalState(appId: number) {
  try {
    const appInfo = await algodClient.getApplicationByID(appId).do();
    const globalState: { [key: string]: any } = {};
    if (appInfo.params["global-state"]) {
      for (const state of appInfo.params["global-state"]) {
        const key = Buffer.from(state.key, "base64").toString();
        const value =
          state.value.type === 1
            ? Buffer.from(state.value.bytes, "base64").toString()
            : state.value.uint;
        globalState[key] = value;
      }
    }
    return globalState;
  } catch (err) {
    console.error("Error fetching global state:", err);
    return {};
  }
}

// ---------------------------
// Create application call txn
// ---------------------------
export async function createAppCallTxn(
  sender: string,
  appId: number,
  method: string,
  args: Uint8Array[] = []
) {
  const suggestedParams = await algodClient.getTransactionParams().do();
  return algosdk.makeApplicationCallTxnFromObject({
    from: sender,
    appIndex: appId,
    onComplete: algosdk.OnApplicationComplete.NoOpOC,
    appArgs: [new Uint8Array(Buffer.from(method)), ...args],
    suggestedParams,
  });
}

// ---------------------------
// Fetch account balance
// ---------------------------
export async function getAccountBalance(address: string): Promise<number> {
  try {
    const accountInfo = await algodClient.accountInformation(address).do();
    return accountInfo.amount;
  } catch (err) {
    console.error("Error fetching balance:", err);
    return 0;
  }
}
