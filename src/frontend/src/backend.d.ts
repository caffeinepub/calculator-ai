import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface backendInterface {
    askMathAssistant(_question: string): Promise<string>;
    clearHistory(): Promise<void>;
    evaluateExpression(_expression: string): Promise<string>;
    getHistory(): Promise<Array<[string, string]>>;
    saveCalculation(expression: string, result: string): Promise<void>;
}
