MathJax offline assets
======================

Purpose
-------
Provide local formula rendering for "(一)数学讲义.htm" without network access.

Source
------
- Package: mathjax
- Version: 3.2.2
- Distribution folder copied: package/es5 -> assets/mathjax/es5

Entry used by lecture page
--------------------------
./assets/mathjax/es5/tex-mml-chtml.js

Notes
-----
- This directory is intentionally local and self-contained for offline classrooms.
- If you upgrade MathJax, keep the same entry path to avoid changing the HTML.
