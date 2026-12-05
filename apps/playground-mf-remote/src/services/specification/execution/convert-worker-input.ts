import {
  conversionWorkerInputSchema,
  type ConversionWorkerResult,
} from '../conversion-channel';

export async function convertWorkerInput(
  value: unknown,
): Promise<ConversionWorkerResult> {
  try {
    const input = conversionWorkerInputSchema.parse(value);

    const [graphCore, conversion, visitor] = await Promise.all([
      import(
        /* webpackChunkName: "specification-converter" */
        '@codegena/graph-core'
      ),
      import(
        /* webpackChunkName: "specification-converter" */
        '@codegena/graph-core/conversion'
      ),
      import(
        /* webpackChunkName: "specification-converter" */
        '@codegena/oas3-visitor-typescript'
      ),
    ]);

    const graph = await conversion.convertSourceToGraph(input, [
      new visitor.TypescriptParserVisitor(),
    ]);
    const serializableGraph = graphCore.mapGraphPayloadToWorkerPayload(graph);

    return { serializedGraph: JSON.stringify(serializableGraph) };
  }
  catch (error) {
    const message = error instanceof Error ? error.message : 'Conversion failed.';

    return { error: message };
  }
}
