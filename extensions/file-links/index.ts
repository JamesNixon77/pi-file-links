import { homedir } from "node:os";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { linkifyHomePaths } from "./linkify.ts";

export default function (pi: ExtensionAPI) {
	const home = homedir();

	pi.registerMarkdownTransformer((markdown, context) => {
		if (context.messageType !== "assistant" || context.isStreaming) return markdown;
		return linkifyHomePaths(markdown, home);
	});
}
