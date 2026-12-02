const t = '<script https:="" cdn.jsdelivr.net=""></script>';
const parts = [
  [/\s[^"'\s=<>]*"/g, "step1 (space + name + quote)"],
  [/\s[^"'\s=<>]*"[^"'\s<>]*="/g, "step2 (+ =)"],
  [/\s[^"'\s=<>]*"[^"'\s<>]*="[^"]*"/g, "step3 (+ value)"],
  [/\s[^"'\s=<>]*"[^"'\s<>"]*="[^"]*"/g, "current (name class has \")"],
];
for (const [re, label] of parts) console.log(label, "=>", JSON.stringify(t.match(re)));
