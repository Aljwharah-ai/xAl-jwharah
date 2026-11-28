import { pathToFileURL } from "node:url";

const OWNER = /^[a-z0-9][a-z0-9_-]*$/i;
const UUID = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const AJ_SLUG = "al-jwharah";

export function releaseProject(env) {
  const owner = env.RAKAZO_EXPO_OWNER;
  const id = env.RAKAZO_EXPO_PROJECT_ID;
  const token = env.EXPO_TOKEN;
  if (!owner || !OWNER.test(owner))
    throw new Error("Set AJ_EXPO_OWNER to the Aj Expo account slug.");
  if (!id || !UUID.test(id)) throw new Error("Set AJ_EXPO_PROJECT_ID to the Aj EAS project UUID.");
  if (!token?.trim())
    throw new Error("Set the AJ_EXPO_TOKEN GitHub secret for the Aj Expo project.");
  return { id, token, fullName: `@${owner}/${AJ_SLUG}` };
}

export async function verifyReleaseProject(env, fetchImpl = fetch) {
  const { id, token, fullName } = releaseProject(env);
  let response;
  try {
    const result = await fetchImpl("https://api.expo.dev/graphql", {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({
        query: "query AppInfo($appId: String!) { app { byId(appId: $appId) { id fullName } } }",
        variables: { appId: id },
      }),
      redirect: "error",
      signal: AbortSignal.timeout(15_000),
    });
    if (!result.ok) throw new Error("Expo rejected the preflight.");
    response = await result.json();
  } catch {
    throw new Error("Could not verify the Aj Expo project with AJ_EXPO_TOKEN.");
  }
  const app = response?.data?.app?.byId;
  if (response?.errors?.length || app?.id !== id || app?.fullName !== fullName) {
    throw new Error("The Expo project must match AJ_EXPO_OWNER and the al-jwharah slug.");
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await verifyReleaseProject(process.env);
    console.log("Verified Aj Expo project identity.");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
