import { NextResponse } from "next/server";
import { cmsConfig } from "@/lib/cmsConfig";

export function GET() {
  return new NextResponse(cmsConfig, {
    headers: {
      "Content-Type": "text/yaml; charset=utf-8",
    },
  });
}
