import { statSync } from "node:fs";
import { resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

export type FilePredicate = (path: string) => boolean;

function escapeRegExp(value: string): string {
	return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function defaultIsFile(path: string): boolean {
	try {
		return statSync(path).isFile();
	} catch {
		return false;
	}
}

function splitCandidate(raw: string, isFile: FilePredicate): { path: string; suffix: string } | undefined {
	let candidate = raw;
	let punctuation = "";
	while (/[.,;!?]$/.test(candidate)) {
		punctuation = candidate.slice(-1) + punctuation;
		candidate = candidate.slice(0, -1);
	}

	if (isFile(candidate)) return { path: candidate, suffix: punctuation };

	const location = candidate.match(/^(.*?):(\d+)(?::(\d+))?$/);
	if (location && isFile(location[1])) {
		const locationSuffix = `:${location[2]}${location[3] ? `:${location[3]}` : ""}`;
		return { path: location[1], suffix: locationSuffix + punctuation };
	}

	// A colon commonly follows a path in prose and is not part of the file.
	if (candidate.endsWith(":")) {
		const withoutColon = candidate.slice(0, -1);
		if (isFile(withoutColon)) return { path: withoutColon, suffix: `:${punctuation}` };
	}

	return undefined;
}

/** Link existing absolute files rooted under `home` while preserving Markdown structure. */
export function linkifyHomePaths(markdown: string, home: string, isFile: FilePredicate = defaultIsFile): string {
	const normalizedHome = resolve(home);
	const homePrefix = normalizedHome.endsWith(sep) ? normalizedHome : `${normalizedHome}${sep}`;
	const pathPattern = new RegExp(`${escapeRegExp(normalizedHome)}/[^\\s<>"'\u0060\\[\\]{}()*]+`, "g");
	const fileCache = new Map<string, boolean>();
	const cachedIsFile: FilePredicate = (path) => {
		const absolute = resolve(path);
		if (!absolute.startsWith(homePrefix)) return false;
		const cached = fileCache.get(absolute);
		if (cached !== undefined) return cached;
		const result = isFile(absolute);
		fileCache.set(absolute, result);
		return result;
	};

	let inFence: "```" | "~~~" | undefined;
	return markdown
		.split("\n")
		.map((line) => {
			const trimmed = line.trimStart();
			if (inFence) {
				if (trimmed.startsWith(inFence)) inFence = undefined;
				return line;
			}
			if (trimmed.startsWith("```") || trimmed.startsWith("~~~")) {
				inFence = trimmed.startsWith("```") ? "```" : "~~~";
				return line;
			}

			const protectedSegments: string[] = [];
			const protect = (value: string): string => {
				const index = protectedSegments.push(value) - 1;
				return `\u0000PI_FILE_LINK_${index}\u0000`;
			};

			let output = line.replace(/!?\[[^\]\n]*\]\([^\)\n]+\)/g, (value) => protect(value));
			output = output.replace(/(`+)([^`\n]+)\1/g, (value, ticks: string, content: string) => {
				const match = content.match(pathPattern);
				if (!match || match.length !== 1 || match[0] !== content) return protect(value);
				const parsed = splitCandidate(content, cachedIsFile);
				if (!parsed) return protect(value);
				return protect(`[${ticks}${parsed.path}${ticks}](${pathToFileURL(parsed.path).href})${parsed.suffix}`);
			});

			output = output.replace(pathPattern, (raw) => {
				const parsed = splitCandidate(raw, cachedIsFile);
				if (!parsed) return raw;
				return protect(`[${parsed.path}](${pathToFileURL(parsed.path).href})${parsed.suffix}`);
			});

			return output.replace(/\u0000PI_FILE_LINK_(\d+)\u0000/g, (_value, index: string) => {
				return protectedSegments[Number(index)] ?? "";
			});
		})
		.join("\n");
}
