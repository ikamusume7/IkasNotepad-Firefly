import { h } from "hastscript";
import { visit } from "unist-util-visit";
import linkCardData from "../constants/link-card-data.json" with { type: "json" };

const cache = new Map();

function resolveUrl(base, rel) {
	if (!rel) return "";
	try {
		return new URL(rel, base).toString();
	} catch {
		return "";
	}
}

function extractMeta(html, url) {
	const pick = (re) => {
		const m = html.match(re);
		return m ? m[1].replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim() : "";
	};
	const ogTitle =
		pick(/<meta[^>]+property=["']og:title["'][^>]*content=["']([^"']*)["']/i) ||
		pick(/<meta[^>]+content=["']([^"']*)["'][^>]*property=["']og:title["']/i);
	const titleTag = pick(/<title[^>]*>([^<]*)<\/title>/i);
	const ogDesc =
		pick(/<meta[^>]+property=["']og:description["'][^>]*content=["']([^"']*)["']/i) ||
		pick(/<meta[^>]+content=["']([^"']*)["'][^>]*property=["']og:description["']/i);
	const metaDesc = pick(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/i);
	const ogImage =
		pick(/<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']*)["']/i) ||
		pick(/<meta[^>]+content=["']([^"']*)["'][^>]*property=["']og:image["']/i);
	const icon =
		pick(/<link[^>]+rel=["'][^"']*icon[^"']*["'][^>]*href=["']([^"']*)["']/i) ||
		pick(/<link[^>]+href=["']([^"']*)["'][^>]*rel=["'][^"']*icon[^"']*["']/i);
	return {
		title: ogTitle || titleTag || "",
		description: ogDesc || metaDesc || "",
		image: resolveUrl(url, ogImage),
		favicon: resolveUrl(url, icon),
	};
}

async function fetchMeta(url) {
	if (cache.has(url)) return cache.get(url);
	const preset = linkCardData[url];
	if (preset && (preset.title || preset.description)) {
		cache.set(url, preset);
		return preset;
	}
	const meta = { title: "", description: "", image: "", favicon: "" };
	try {
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), 8000);
		const res = await fetch(url, {
			redirect: "follow",
			signal: controller.signal,
			headers: {
				"user-agent": "Mozilla/5.0 (compatible; FireflyLinkCard/1.0)",
				accept: "text/html,application/xhtml+xml",
			},
		});
		clearTimeout(timer);
		if (res.ok) {
			const ct = res.headers.get("content-type") || "";
			if (ct.includes("text/html") || ct.includes("application/xhtml")) {
				const html = (await res.text()).slice(0, 300000);
				Object.assign(meta, extractMeta(html, url));
			}
		}
	} catch {
		// 抓取失败时使用域名兜底
	}
	cache.set(url, meta);
	return meta;
}

export function rehypeLinkCard() {
	return async (tree) => {
		const targets = [];
		visit(tree, "element", (node, index, parent) => {
			if (
				node.tagName === "link" &&
				node.properties &&
				typeof node.properties.url === "string"
			) {
				targets.push({ node, index, parent });
			}
		});
		for (const { node, index, parent } of targets) {
			const url = node.properties.url;
			let host = "";
			try {
				host = new URL(url).hostname;
			} catch {
				continue;
			}
			const meta = await fetchMeta(url);
			const children = [
				h("div", { class: "link-card-body" }, [
					h("div", { class: "link-card-title" }, meta.title || host),
					meta.description
						? h("div", { class: "link-card-desc" }, meta.description)
						: null,
					h("div", { class: "link-card-host" }, [
						meta.favicon
							? h("img", {
									class: "link-card-favicon",
									src: meta.favicon,
									alt: "",
									loading: "lazy",
								})
							: null,
						h("span", {}, host),
					]),
				].filter(Boolean)),
				meta.image
					? h("div", { class: "link-card-thumb" }, [
							h("img", { src: meta.image, alt: "", loading: "lazy" }),
						])
					: null,
			].filter(Boolean);
			const card = h(
				"a",
				{
					class: "link-card no-styling",
					href: url,
					target: "_blank",
					rel: "noopener noreferrer",
				},
				children,
			);
			if (parent && typeof index === "number") {
				parent.children[index] = card;
			}
		}
	};
}