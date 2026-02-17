// // phpComplexityChecker.js
// import parser from 'php-parser';

// export function analyzePHPComplexity(code, threshold = 10) {
//     const engine = new parser.Engine({
//         parser: {
//             extractDoc: true,
//             php7: true
//         },
//         ast: {
//             withPositions: true
//         }
//     });

//     let ast;
//     try {
//         ast = engine.parseCode(code);
//     } catch (e) {
//         return [{ error: 'Failed to parse PHP code', details: e.message }];
//     }

//     const results = [];

//     function countComplexity(node) {
//         let complexity = 1;

//         parser.traverse(node, {
//             enter: function (childNode) {
//                 const type = childNode.kind;

//                 if (['if', 'for', 'foreach', 'while', 'case', 'catch', 'logical', 'bin'].includes(type)) {
//                     complexity++;
//                 }
//                 // Add more conditions if needed
//             }
//         });

//         return complexity;
//     }

//     parser.traverse(ast, {
//         enter(node) {
//             if (node.kind === 'function' || node.kind === 'method') {
//                 const name = node.name?.name || 'anonymous';
//                 const complexity = countComplexity(node);

//                 if (complexity > threshold) {
//                     results.push({
//                         function: name,
//                         complexity,
//                         message: `Function "${name}" is too complex (${complexity}). Consider refactoring.`
//                     });
//                 }
//             }
//         }
//     });

//     return results;
// }
