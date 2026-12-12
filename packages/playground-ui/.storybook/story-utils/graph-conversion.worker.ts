import { startGraphConversionWorker } from '@codegena/graph-core/conversion';
import { TypescriptParserVisitor } from '@codegena/oas3-visitor-typescript';

startGraphConversionWorker([new TypescriptParserVisitor()]);
