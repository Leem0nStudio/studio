declare module 'genkit/flow' {
  export interface FlowContext {
    ai?: any;
  }
  
  export interface FlowSideChannel<T> {
    ai?: any;
    [key: string]: any;
  }
  
  export interface Flow<T = any> {
    (input: any, context?: FlowSideChannel<any>): Promise<any>;
    [key: string]: any;
  }
}