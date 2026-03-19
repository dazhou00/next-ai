import { streamText, UIMessage, convertToModelMessages, tool, stepCountIs } from "ai";
import { deepseek } from "@ai-sdk/deepseek";
import { z } from "zod";
export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: deepseek("deepseek-chat"),
    messages: await convertToModelMessages(messages),
    stopWhen: stepCountIs(5), // 使得模型在任何给定的生成过程中最多可以使用5个“步骤”
    tools: {
      weather: tool({
        description: "Get the weather in a location (fahrenheit)",
        inputSchema: z.object({
          location: z.string().describe("The location to get the weather for"),
        }),
        execute: async ({ location }) => {
          // 这里模拟随机了一个温度，这是一个在服务器上运行的异步函数，因此你可以从外部API获取真实数据。
          const temperature = Math.round(Math.random() * (90 - 32) + 32);
          return {
            location,
            temperature,
          };
        },
      }),
      convertFahrenheitToCelsius: tool({
        description: "Convert a temperature in fahrenheit to celsius",
        inputSchema: z.object({
          temperature: z.number().describe("The temperature in fahrenheit to convert"),
        }),
        execute: async ({ temperature }) => {
          const celsius = Math.round((temperature - 32) * (5 / 9));
          return {
            celsius,
          };
        },
      }),
    },
    onStepFinish: ({ toolResults }) => {
      // 每个步骤中的toolResults
      console.log(toolResults);
    },
  });

  return result.toUIMessageStreamResponse(); // 该函数会将结果转换为流式响应对象
}
