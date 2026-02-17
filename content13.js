(function () {
    function extractFilenameFromElement(element) {
        return element.getAttribute('aria-label');
    }

    // function getCodeLines(diffTable) {
    //     const rows = diffTable.querySelectorAll(".lines-wrapper pre div");
    //     const lines = [];
    //     rows.forEach(row => {
    //         const lineType = row.querySelector(".diff-line-type");
    //         const codeCell = row.querySelector("span.code-diff");
    //         if (codeCell && (lineType?.innerText === "+" || lineType?.innerText === "-")) {
    //             lines.push(codeCell.innerText);
    //         }
    //     });
    //     return lines;
    // }
    function getCodeLines(diffTable) {
        const addedLines = [];
        const rows = diffTable.querySelectorAll(".lines-wrapper pre div");
        rows.forEach(row => {
            const lineType = row.querySelector(".diff-line-type");
            const codeCell = row.querySelector("span.code-diff");
            if (codeCell && lineType?.innerText === "+") {
                addedLines.push(codeCell.innerText);
            }
        });
        return addedLines;
    }
    

    function getNonEmptyLines(lines) {
        return lines.filter(line => line.trim() !== '');
    }

    function countCommentLines(lines) {
        return lines.filter(line =>
            line.trim().startsWith("//") ||
            line.trim().startsWith("/*") ||
            line.trim().startsWith("*") ||
            line.trim().startsWith("#")
        ).length;
    }

    function detectDebuggingStatements(lines) {
        const patterns = [
            /console\.log\(/i,
            /print\(/i,
            /System\.out\.println\(/i,
            /logger\.(debug|info|error|warn)\(/i,
            /Log::(debug|info|error|warning|notice|alert|critical|emergency)\(/i,
            /dd\(/i,
            /echo\s+/i,
            /dump\(/i,
        ];
        return lines
            .map((line, index) => {
                for (let pattern of patterns) {
                    if (pattern.test(line)) {
                        return `🐞 Debug/logging statement on line ${index + 1}: ${line.trim()}`;
                    }
                }
                return null;
            })
            .filter(Boolean);
    }
    
    function checkUnbalancedBraces(lines) {
        let depth = 0;
        const alerts = [];
        lines.forEach((line, index) => {
            for (let char of line) {
                if (char === '{') depth++;
                if (char === '}') depth--;
            }
            if (depth < 0) {
                alerts.push(`⚠️ Extra closing brace at line ${index + 1}: ${line.trim()}`);
                depth = 0;
            }
        });
        if (depth > 0) {
            alerts.push(`⚠️ ${depth} unmatched opening brace(s) in this block.`);
        }
        return alerts;
    }

    function checkCodeComplexity(lines) {
        const issues = [];
        lines.forEach((line, index) => {
            if (/(if|for|while)\s*\(.*\)/.test(line)) {
                issues.push(`⚠️ Complex logic on line ${index + 1}: ${line.trim()}`);
            }
        });
        return issues;
    }

    const fileSections = document.querySelectorAll('[data-qa="branch-diff-file"]');
    const report = [];

    fileSections.forEach(section => {
        const filename = extractFilenameFromElement(section);
        const diffTable = section.querySelector('.chunks-wrapper');
        if (!diffTable) return;

        const codeLines = getCodeLines(diffTable);
        const nonEmpty = getNonEmptyLines(codeLines);
        const total = codeLines.length;
        const comments = countCommentLines(nonEmpty);
        const percent = total ? ((comments / total) * 100).toFixed(2) + "%" : "0%";

        report.push(`📄 File: ${filename}`);
        report.push(`🔢 Total Lines: ${total}`);
        report.push(`✅ Effective Lines: ${nonEmpty.length}`);
        report.push(`💬 Comments: ${comments} (${percent})`);

        const debugFindings = detectDebuggingStatements(codeLines);
        if (debugFindings.length) {
            report.push(`🐞 Debugging statements found:`);
            report.push(...debugFindings);
        } else {
            report.push(`✅ No debug code.`);
        }

        const braceWarnings = checkUnbalancedBraces(codeLines);
        if (braceWarnings.length) {
            report.push(`⚠️ Bracket Warnings:`);
            report.push(...braceWarnings);
        }

        // const complexityWarnings = checkCodeComplexity(codeLines);
        // if (complexityWarnings.length) {
        //     report.push(`⚠️ Complexity Warnings:`);
        //     report.push(...complexityWarnings);
        // }

        report.push(`==================================================\n`);
    });

    // Downloadable Report
    const blob = new Blob([report.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Accurate_PR_Review.txt";
    a.click();
    URL.revokeObjectURL(url);
})();
