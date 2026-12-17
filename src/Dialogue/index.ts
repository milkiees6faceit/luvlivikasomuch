import raw from "./lines.json";
import { c } from "../Assets/pixel";
export function read(id: string): string[][] {
  const lines =
    id === "letter"
      ? [["", raw.message || "Для тебя…"]]
      : (raw as unknown as Record<string, string[][]>)[id];
  c.font = '500 14px "Pixelify Sans"';
  return lines.flatMap(([who, s]) => {
    const result: string[][] = [];
    let page = "",
      row = "",
      count = 1;
    for (const part of s.trim().split(/(\s+)/)) {
      if (c.measureText(row + part).width > 414 || part.includes("\n")) {
        if (count === 2) {
          result.push([who, page.trim()]);
          page = "";
          count = 0;
        }
        count++;
        row = "";
      }
      row += part;
      page += part;
    }
    result.push([who, page.trim()]);
    return result;
  });
}
