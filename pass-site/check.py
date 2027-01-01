"""Verify the intentionally public, synthetic-only Pass presentation."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import hashlib
import json
import re
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parent
PUBLIC = ROOT / "public"
BASE = "https://fundlix.net/pass/"
REPO = "https://github.com/hpoenixf/fundlix-pass"
SOURCE_UPDATE = REPO + "/commit/a4482a6488da876175314e793d73240cfdc574c9"
HOST_LINKS = {
    "zh-CN": "https://github.com/hpoenixf/fundlix-pass/blob/dsh-v1.2.2/integrations/dsh/README.md",
    "en": "https://github.com/hpoenixf/fundlix-pass/blob/dsh-v1.2.2/docs/dsh-first-session.en.md",
}
CODING_GUIDE = "https://github.com/hpoenixf/fundlix-pass/blob/dsh-v1.2.2/docs/private-hosts.md"
MAC_GUIDE = REPO + "/blob/dsh-v1.2.2/docs/mac-desktop.md"
MAC_TRACKING = "https://github.com/hpoenixf/fundlix-pass/issues/93"
PACKAGE_LINKS = {
    "https://www.npmjs.com/package/@fundlix/dsh-pass/v/1.2.2",
    "https://www.npmjs.com/package/@fundlix/pass-plugins/v/1.2.2",
    "https://www.npmjs.com/package/@fundlix/pass/v/0.1.0-alpha.2",
}
PATHS = {"index.html", "en/index.html", "demo/index.html", "first-share/index.html", "assets/architecture-en.svg",
         "assets/architecture-zh.svg", "assets/icons.svg", "assets/pass-mark.svg",
         "assets/pass.css", "sitemap.xml", "dsh/index.html", "en/dsh/index.html"}


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tags, self.ids, self.texts = [], set(), []
        self.structured = []
        self.in_script = False

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag == "script":
            assert attributes == [("type", "application/ld+json")]
            self.in_script = True
        assert tag not in {"form", "input", "textarea", "iframe", "object", "embed"}
        assert not any(key.lower().startswith("on") for key in attrs)
        if "id" in attrs:
            assert attrs["id"] not in self.ids
            self.ids.add(attrs["id"])
        self.tags.append((tag, attrs))

    handle_startendtag = handle_starttag

    def handle_endtag(self, tag):
        if tag == "script":
            self.in_script = False

    def handle_data(self, text):
        if self.in_script:
            self.structured.append(json.loads(text))
        else:
            self.texts.append(text)


def check():
    assert {str(p.relative_to(PUBLIC)) for p in PUBLIC.rglob("*") if p.is_file()} == PATHS
    lock = json.loads((ROOT.parent / "source-lock.json").read_text())
    assert lock["passPreview"] == "synthetic-public"
    assert lock["pass"]["repository"] == "hpoenixf/fundlix-pass"
    assert set(lock["pass"]["files"]) == PATHS
    for name in PATHS:
        p = PUBLIC / name
        assert p.is_file() and not p.is_symlink()
        assert hashlib.sha256(p.read_bytes()).hexdigest() == lock["pass"]["files"][name]
    locales = {"zh-CN": BASE, "en": BASE + "en/", "x-default": BASE}
    for relative, lang in (("index.html", "zh-CN"), ("en/index.html", "en")):
        p = PUBLIC / relative
        parsed = Page()
        parsed.feed(p.read_text())
        assert [(t, a["lang"]) for t, a in parsed.tags if t == "html"] == [("html", lang)]
        canonicals = [a["href"] for t, a in parsed.tags if t == "link" and a.get("rel") == "canonical"]
        assert canonicals == [locales[lang]]
        title, = re.findall(r"<title>([^<]+)</title>", p.read_text())
        description, = [a["content"] for t, a in parsed.tags if t == "meta" and a.get("name") == "description"]
        image = "https://fundlix.net/assets/xiaoling.png"
        assert "assets/xiaoling.png" in lock["product"]["files"]
        expected = {"og:type": "website", "og:site_name": "Fundlix Pass", "og:title": title,
                    "og:description": description, "og:url": locales[lang], "og:image": image}
        og = [(a["property"], a["content"]) for t, a in parsed.tags
              if t == "meta" and a.get("property", "").startswith("og:")]
        assert len(og) == len(expected) and dict(og) == expected
        assert sum(t == "script" for t, _ in parsed.tags) == 1 and not parsed.in_script
        assert parsed.structured == [{"@context": "https://schema.org", "@type": "WebPage",
                                      "url": locales[lang], "inLanguage": lang, "name": title,
                                      "description": description, "image": image}]
        alternates = {a["hreflang"]: a["href"] for t, a in parsed.tags if t == "link" and a.get("rel") == "alternate"}
        assert alternates == locales
        robots = [a["content"] for t, a in parsed.tags if t == "meta" and a.get("name") == "robots"]
        assert robots == ["index,follow"]
        assert {"main", "scenarios", "integrations", "integrations-title", "status"}.issubset(parsed.ids)
        assert not ({"architecture", "flow", "ecosystem", "try", "data"} & parsed.ids)
        assert sum(tag == "section" for tag, _ in parsed.tags) == 3
        assert sum(tag == "article" for tag, _ in parsed.tags) == 6
        assert not any(tag in {"pre", "code"} for tag, _ in parsed.tags)
        assert not any("architecture-" in attrs.get("src", "") for _, attrs in parsed.tags)
        links = [a["href"] for t, a in parsed.tags if t == "a" and "href" in a]
        assert links.count(REPO) == 1
        assert links.count(SOURCE_UPDATE) == 1
        assert len([a for t,a in parsed.tags if t == "a" and a.get("class") == "site-star" and a.get("href") == REPO and "Star" in a.get("aria-label", "")]) == 1
        assert ("en/" if lang == "zh-CN" else "../") in links
        assert ("https://fundlix.net/zh-CN/" if lang == "zh-CN" else "https://fundlix.net/") in links
        developer_docs = ("https://fundlix.net/zh-CN/developers/pass/" if lang == "zh-CN"
                          else "https://fundlix.net/developers/pass/")
        assert links.count(developer_docs) == 1
        for expected_link in {HOST_LINKS[lang], CODING_GUIDE, MAC_GUIDE, MAC_TRACKING, *PACKAGE_LINKS}:
            assert links.count(expected_link) == 1, (relative, expected_link)
        walkthrough = "https://fundlix.net/article/" + ("" if lang == "zh-CN" else "en/") + "articles/pass-shared-memory-three-hosts"
        assert links.count(walkthrough) == 1
        assert links.count("#integrations") == 2
        assert links.count("dsh/") == 2, (relative, "DSH landing entry")
        assert links.count("demo/" if lang == "zh-CN" else "../demo/?lang=en") == 1
        visible = " ".join(parsed.texts)
        for phrase in (["MIT", "仅合成数据", "npm 实验预览已发布", "尚无稳定生产版", "凭证功能尚未支持", "不要输入真实个人资料", "演示密钥公开可推导", "不能保护真实资料"] if lang == "zh-CN"
                       else ["MIT", "Synthetic-only", "public npm alpha preview", "No stable production release", "Credentials are not supported", "do not enter real personal data", "demo key is publicly derivable", "does not protect real data"]):
            assert phrase.casefold() in visible.casefold(), (relative, phrase)
        for version in ("0.1.0-alpha.2", "1.2.2", "24.24.0", "0.4.0-rc.2", "0.180.0", "2.0.6", "1.19.6"):
            assert version in visible, (relative, version)
        for phrase in (["低敏", "单用户 Linux", "尚无独立安全审计", "Apple Silicon", "源码安装预览", "临时主目录", "local APFS", "虚构记录", "Intel Mac 和 Windows 不支持"] if lang == "zh-CN"
                       else ["low-sensitivity", "single-user Linux", "no independent security audit", "Apple Silicon", "source preview", "temporary home", "local APFS", "invented records", "Intel Macs and Windows are unsupported"]):
            assert phrase.casefold() in visible.casefold(), (relative, phrase)
        assert "0.1.0-alpha.1" not in visible
        assert visible.count("1.2.2") >= 3
        assert not re.search(r"(?<![\d.])(?:1\.0\.0|1\.1\.0|1\.2\.0|1\.2\.1)(?![\d.])", visible)
        assert not re.search(r"仓库仍为私有|仓库私有|repository (?:is|remains) private|AGY/Gemini|Ant Fund|蚂蚁基金|第二个产品|第二个独立产品|产品\s*02|product\s*02|四层架构|four.layer|工程设计|engineering design|stdio MCP|Node.js|npm test", visible, re.I)
        for tag, attrs in parsed.tags:
            for key in ("src", "href"):
                if key not in attrs:
                    continue
                value = attrs[key]
                part = urlsplit(value)
                if part.netloc or part.scheme:
                    assert key == "href" and value in {*locales.values(), REPO,
                                                        "https://fundlix.net/", "https://fundlix.net/zh-CN/",
                                                        "https://fundlix.net/learn/#financial-records", "https://fundlix.net/zh-CN/learn/#financial-records", developer_docs, walkthrough, SOURCE_UPDATE, HOST_LINKS[lang], CODING_GUIDE, MAC_GUIDE, MAC_TRACKING, *PACKAGE_LINKS}, (relative, value)
                elif not part.path:
                    if part.fragment:
                        assert part.fragment in parsed.ids
                else:
                    target = (p.parent / unquote(part.path)).resolve()
                    assert target.is_relative_to(PUBLIC.resolve())
                    if target.is_dir():
                        target /= "index.html"
                    assert target.is_file(), (relative, value)
    dsh_locales = {"zh-CN": BASE+"dsh/", "en": BASE+"en/dsh/", "x-default": BASE+"dsh/"}
    for relative, lang in (("dsh/index.html", "zh-CN"), ("en/dsh/index.html", "en")):
        p = PUBLIC / relative
        page = Page()
        page.feed(p.read_text())
        assert [a["lang"] for t, a in page.tags if t == "html"] == [lang]
        assert [a["href"] for t, a in page.tags if a.get("rel") == "canonical"] == [dsh_locales[lang]]
        assert {a["hreflang"]: a["href"] for t, a in page.tags if a.get("rel") == "alternate"} == dsh_locales
        title, = re.findall(r"<title>([^<]+)</title>", p.read_text())
        description, = [a["content"] for t, a in page.tags if t == "meta" and a.get("name") == "description"]
        image = "https://fundlix.net/assets/xiaoling.png"
        assert page.structured == [{"@context": "https://schema.org", "@type": "WebPage",
                                    "url": dsh_locales[lang], "inLanguage": lang, "name": title,
                                    "description": description, "image": image}]
        expected = {"og:type": "website", "og:site_name": "Fundlix Pass", "og:title": title,
                    "og:description": description, "og:url": dsh_locales[lang], "og:image": image}
        og = [(a["property"], a["content"]) for t, a in page.tags
              if t == "meta" and a.get("property", "").startswith("og:")]
        assert len(og) == len(expected) and dict(og) == expected
        assert [a["content"] for t, a in page.tags if t == "meta" and a.get("name") == "robots"] == ["index,follow"]
        assert {"main", "hero-title", "cases", "features", "start", "start-title"}.issubset(page.ids)
        assert sum(t == "h1" for t, _ in page.tags) == 1
        assert sum(t == "script" for t, _ in page.tags) == 1 and not page.in_script
        assert not any(t in {"pre", "code"} for t, _ in page.tags)
        links = [a["href"] for t, a in page.tags if t == "a"]
        base = "../" if lang == "zh-CN" else "../../"
        other = "../en/dsh/" if lang == "zh-CN" else "../../dsh/"
        demo = base+"demo/"+("" if lang == "zh-CN" else "?lang=en")
        assert other in links and "../" in links and demo in links and "#start" in links
        assert links.count(REPO) == links.count(HOST_LINKS[lang]) == links.count(MAC_GUIDE) == 1
        assert links.count("https://www.npmjs.com/package/@fundlix/dsh-pass/v/1.2.2") == 1
        visible = " ".join(page.texts)
        for phrase in (["虚构示意", "无需 DSH、模型账号", "记录", "查找与更新", "按会话复用", "备份与恢复", "单用户 Linux x64", "尚无独立安全审计", "Apple Silicon", "Intel Mac 和 Windows 不支持", "不自动读取整个聊天历史"] if lang == "zh-CN"
                       else ["fictional illustration", "does not require DSH, a model account", "Save", "Find and update", "Reuse in a session", "Back up and recover", "single-user Linux x64", "No independent security audit", "Apple Silicon", "Intel Macs and Windows are unsupported", "No automatic chat-history extraction"]):
            assert phrase.casefold() in visible.casefold(), (relative, phrase)
        assert visible.index("TypeScript") < visible.index("Apple Silicon")
        allowed_external = {*dsh_locales.values(), REPO, HOST_LINKS[lang], MAC_GUIDE,
                            REPO+"/releases/tag/dsh-v1.2.2",
                            "https://www.npmjs.com/package/@fundlix/dsh-pass/v/1.2.2"}
        for tag, attrs in page.tags:
            for key in ("src", "href"):
                if key not in attrs:
                    continue
                value = attrs[key]
                part = urlsplit(value)
                if part.netloc or part.scheme:
                    assert key == "href" and value in allowed_external, (relative, value)
                elif not part.path:
                    if part.fragment:
                        assert part.fragment in page.ids
                else:
                    target = (p.parent / unquote(part.path)).resolve()
                    assert target.is_relative_to(PUBLIC.resolve())
                    if target.is_dir():
                        target /= "index.html"
                    assert target.is_file(), (relative, value)
    for name in PATHS:
        if name.endswith(".svg"):
            xml = ET.parse(PUBLIC / name).getroot()
            for node in xml.iter():
                assert node.tag.split("}")[-1] not in {"script", "foreignObject"}
                for key, value in node.items():
                    assert not key.lower().startswith("on")
                    if key.split("}")[-1] == "href":
                        assert value.startswith("#")
    assert (PUBLIC / "index.html").read_text().count('href="first-share/"') == 2
    guide = Page()
    guide.feed((PUBLIC / "first-share/index.html").read_text())
    assert [(a["lang"]) for t, a in guide.tags if t == "html"] == ["zh-CN"]
    assert [a["href"] for t, a in guide.tags if a.get("rel") == "canonical"] == [BASE+"first-share/"]
    assert not any(t == "script" for t, a in guide.tags)
    for phrase in ("虚构记录", "已有库请跳过", "SHARE", "/pass clear", "服务商", "pass_clear"):
        assert phrase in " ".join(guide.texts)
    for tag, attrs in guide.tags:
        for key in ("src", "href"):
            if key not in attrs:
                continue
            value = attrs[key]
            if value.startswith("#"):
                assert value[1:] in guide.ids
            else:
                assert value in {"../", "../#integrations", "../demo/", "../assets/pass.css",
                                 "../assets/pass-mark.svg", BASE+"first-share/", HOST_LINKS["zh-CN"],
                                 "https://fundlix.net/article/articles/pass-shared-memory-three-hosts"}, value
    demo = (PUBLIC / "demo/index.html").read_text()
    assert '<link rel="canonical" href="' + BASE + 'demo/">' in demo
    for label in ("一条记忆，三个宿主", "One memory, three hosts", "72a4ce3", "DSH", "Codex", "OpenCode"):
        assert label in demo
    assert not re.search(r"<(?:form|iframe|object|embed|input|textarea)\b|<script[^>]+src=|\b(?:fetch|WebSocket|XMLHttpRequest|sendBeacon)\s*\(", demo, re.I)
    css = (PUBLIC / "assets/pass.css").read_text()
    assert not re.search(r"@import\b|url\(\s*['\"]?(?:https?:|//)", css, re.I)
    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9", "x": "http://www.w3.org/1999/xhtml"}
    sitemap = ET.parse(PUBLIC / "sitemap.xml").getroot()
    assert [node.find("s:loc", ns).text for node in sitemap.findall("s:url", ns)] == [BASE, BASE+"en/", BASE+"first-share/", BASE+"dsh/", BASE+"en/dsh/"]
    for node in sitemap.findall("s:url", ns):
        loc = node.find("s:loc", ns).text
        expected = ({"zh-CN": BASE+"first-share/"} if loc == BASE+"first-share/" else
                    dsh_locales if loc in dsh_locales.values() else locales)
        assert {link.attrib["hreflang"]: link.attrib["href"] for link in node.findall("x:link", ns)} == expected
    print("Pass: 12 exact public files, Chinese walkthrough, bilingual event replay, bilingual DSH landing, 4 canonical language routes, reciprocal discovery, local assets and synthetic-only scope verified")


if __name__ == "__main__":
    check()
