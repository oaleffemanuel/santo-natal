"""Gera index.html (leigos) e padre/index.html (sacerdotes) a partir de modelo.html."""
from pathlib import Path
raiz = Path(__file__).parent
modelo = (raiz / "modelo.html").read_text(encoding="utf-8")
import re
leigo = re.sub(r"<!--PADRE-INICIO-->.*?<!--PADRE-FIM-->\n?", "", modelo, flags=re.S)
(raiz / "index.html").write_text(leigo.replace("{{BASE}}", "").replace("{{MODO}}", "leigo"), encoding="utf-8")
(raiz / "padre").mkdir(exist_ok=True)
(raiz / "padre" / "index.html").write_text(
    modelo.replace("<!--PADRE-INICIO-->", "").replace("<!--PADRE-FIM-->", "").replace("{{BASE}}", '<base href="../">\n').replace("{{MODO}}", "padre")
          .replace('content="https://oaleffemanuel.github.io/santo-natal/img/og.jpg"', 'content="https://oaleffemanuel.github.io/santo-natal/img/og.jpg"'),
    encoding="utf-8")
print("ok")
