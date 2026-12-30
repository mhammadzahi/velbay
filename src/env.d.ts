/// <reference types="astro/client" />

/** Declarative WebMCP: https://developer.chrome.com/docs/ai/webmcp/declarative-api */
declare namespace astroHTML.JSX {
  interface FormHTMLAttributes {
    toolname?: string;
    tooldescription?: string;
    toolautosubmit?: boolean;
  }
  interface HTMLAttributes {
    toolparamdescription?: string;
  }
}
interface SubmitEvent {
  readonly agentInvoked?: boolean;
  respondWith?(result: Promise<unknown>): void;
}
