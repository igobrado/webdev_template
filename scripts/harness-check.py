#!/usr/bin/env python3
"""Provjerava da su pluginovi, agenti, pravila i skillovi harnessa na mjestu i međusobno usklađeni."""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HARNESS = ROOT / "tools/agent-harness"
errors: list[str] = []


def frontmatter(path: Path) -> str:
    match = re.match(r"---\n(.*?)\n---\n", path.read_text(encoding="utf-8"), re.S)
    return match.group(1) if match else ""


def field(path: Path, name: str) -> str:
    match = re.search(rf"^{name}:\s*(.*)$", frontmatter(path), re.M)
    return match.group(1).strip().strip("\"'") if match else ""


marketplace = json.loads((HARNESS / ".claude-plugin/marketplace.json").read_text())
settings = json.loads((ROOT / ".claude/settings.json").read_text())

known: set[str] = set()  # "plugin:skill", ime iz frontmattera
for plugin in marketplace["plugins"]:
    source = HARNESS / plugin["source"]
    if not source.is_dir() or not any(source.iterdir()):
        errors.append(f"{plugin['name']}: submodul je prazan, pokreni `git submodule update --init`")
        continue
    if "skills" in plugin:
        folders = [source / s for s in plugin["skills"]]
        if (source / "skills").is_dir() or (source / ".mcp.json").exists():
            errors.append(f"{plugin['name']}: `source` pokazuje na korijen repozitorija pa se učitava sve iz njega")
    else:
        manifest = json.loads((source / ".claude-plugin/plugin.json").read_text())
        folders = [p.parent for p in (source / manifest.get("skills", "skills")).glob("*/SKILL.md")]
    for folder in folders:
        skill = folder / "SKILL.md"
        if not skill.is_file() or not field(skill, "name"):
            errors.append(f"{plugin['name']}: nema ispravnog {skill.relative_to(ROOT)}")
            continue
        known.add(f"{plugin['name']}:{field(skill, 'name')}")

names = {f"{p['name']}@{marketplace['name']}" for p in marketplace["plugins"]}
for name in set(settings["enabledPlugins"]) ^ names:
    errors.append(f"{name}: nije i u settings.json i u marketplace.json")

agents = sorted((ROOT / ".claude/agents").glob("*.md"))
skills = sorted((ROOT / ".claude/skills").glob("*/SKILL.md"))
rules = sorted((ROOT / ".claude/rules").glob("*.md"))
for path, expected in [(a, a.stem) for a in agents] + [(s, s.parent.name) for s in skills]:
    if field(path, "name") != expected or not field(path, "description"):
        errors.append(f"{path.relative_to(ROOT)}: `name` mora biti {expected}, a `description` popunjen")

# svaki spomenuti plugin:skill mora postojati
plugins = "|".join(re.escape(p["name"]) for p in marketplace["plugins"])
for path in [*agents, *skills, ROOT / "CLAUDE.md", ROOT / "docs/HARNESS.md"]:
    for ref in re.findall(rf"`((?:{plugins}):[\w-]+)`", path.read_text(encoding="utf-8")):
        if ref not in known:
            errors.append(f"{path.relative_to(ROOT)}: skill {ref} ne postoji")

# putanje na koje se pravila odnose moraju postojati
for path in rules:
    for pattern in re.findall(r'^\s+- "(.+)"$', frontmatter(path), re.M):
        base = ROOT / re.split(r"\*", pattern)[0]
        if not base.exists():
            errors.append(f"{path.relative_to(ROOT)}: putanja {pattern} ne postoji")

if errors:
    print("\n".join(f"✗ {e}" for e in errors))
    sys.exit(1)
print(f"✓ harness: {len(names)} pluginova, {len(agents)} agenta, {len(rules)} pravila, {len(skills)} skilla projekta")
