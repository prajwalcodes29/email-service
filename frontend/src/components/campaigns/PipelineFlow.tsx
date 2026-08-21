import React from 'react';
import { ChevronRightIcon } from 'lucide-react';
import { pipelineStages } from '../../data/platform';
import { formatCompact, formatNumber } from '../../utils/format';

export function PipelineFlow({ total }: {total: number;}) {
  const max = pipelineStages[0].count || 1;
  return (
    <ol className="flex flex-wrap items-stretch gap-1.5 px-4 py-4">
      {pipelineStages.map((stage, i) => {
        const pct = stage.count / max * 100;
        const dropped = i > 0 ? pipelineStages[i - 1].count - stage.count : 0;
        return (
          <li key={stage.id} className="flex min-w-[150px] flex-1 items-center gap-1.5">
            <div className="flex-1 rounded-md border border-line bg-raised px-3 py-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-medium text-ink">{stage.label}</span>
                <span className="tabular text-xs font-semibold text-ink">
                  {formatCompact(Math.round(stage.count / max * total))}
                </span>
              </div>
              <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-ink transition-[width] duration-300 ease-swift"
                  style={{ width: `${pct}%` }} />
                
              </div>
              <p className="mt-1.5 truncate font-mono text-2xs text-ink-subtle">{stage.service}</p>
              {dropped > 0 ?
              <p className="tabular mt-1 text-2xs text-danger">
                  −{formatNumber(Math.round(dropped / max * total))} dropped
                </p> :
              null}
            </div>
            {i < pipelineStages.length - 1 ?
            <ChevronRightIcon className="hidden h-3.5 w-3.5 shrink-0 text-ink-subtle xl:block" /> :
            null}
          </li>);

      })}
    </ol>);

}