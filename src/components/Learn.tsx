import { useState } from 'react';
import { LESSONS, lessonDone, type Lesson, type Project } from '../lib/journey';
import type { Tab } from './Navbar';
import { ProjectKit } from './ProjectKit';
import { Button, Card, Notice, shortAddress } from './ui';

interface Props {
  done: string[];
  setDone: (next: (previous: string[]) => string[]) => void;
  project: Project | null;
  clearProject: () => void;
  setTab: (t: Tab) => void;
}

export function Learn({ done, setDone, project, clearProject, setTab }: Props) {
  const [open, setOpen] = useState(() => (LESSONS.find((l) => !lessonDone(l, done)) ?? LESSONS[0]).id);
  const finished = LESSONS.filter((l) => lessonDone(l, done)).length;
  const toggle = (id: string) => setDone((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));

  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-8">
      <div>
        <h2 className="text-2xl font-bold">From first wallet to mainnet-ready</h2>
        <p className="mt-1 text-gray-400">Eight short lessons. Do one thing, tick it, move on. Your progress is saved in this browser.</p>
      </div>

      <div>
        <div className="mb-1 flex justify-between text-xs text-gray-500">
          <span>
            {finished} of {LESSONS.length} lessons done
          </span>
          {project && (
            <span>
              Working on {project.name} {shortAddress(project.address)} ·{' '}
              <button className="underline hover:text-white" onClick={clearProject}>
                forget
              </button>
            </span>
          )}
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-[#1c1c1f]" role="progressbar" aria-label="Lessons done" aria-valuemin={0} aria-valuemax={LESSONS.length} aria-valuenow={finished}>
          <div className="h-full bg-[#e84142] transition-all duration-500" style={{ width: `${(finished / LESSONS.length) * 100}%` }} />
        </div>
      </div>

      {LESSONS.map((lesson, i) => {
        const isOpen = open === lesson.id;
        const complete = lessonDone(lesson, done);
        return (
          <Card key={lesson.id} className="!p-0">
            <button className="flex w-full items-center gap-3 p-4 text-left" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? '' : lesson.id)}>
              <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-semibold ${complete ? 'bg-emerald-900/60 text-emerald-200' : 'bg-[#e84142]/15 text-[#ff6b6c]'}`}>
                {complete ? '✓' : i + 1}
              </span>
              <span className="flex-1 font-semibold">{lesson.title}</span>
              <span className="text-xs text-gray-500">{lesson.minutes} min</span>
            </button>

            {isOpen && (
              <div className="space-y-4 border-t border-[#242428] p-4">
                <p className="text-gray-300">{lesson.why}</p>
                <ul className="space-y-2">
                  {lesson.tasks.map((t) => (
                    <li key={t.id}>
                      <label className="flex cursor-pointer gap-3 text-sm text-gray-200">
                        <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#e84142]" checked={done.includes(t.id)} onChange={() => toggle(t.id)} />
                        {t.text}
                      </label>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center gap-3">
                  {lesson.tab && <Button onClick={() => setTab(lesson.tab!.to)}>{lesson.tab.label}</Button>}
                  {lesson.link && (
                    <a className="text-sm text-[#ff6b6c] hover:underline" href={lesson.link.href} target="_blank" rel="noreferrer">
                      {lesson.link.label} ↗
                    </a>
                  )}
                </div>

                {lesson.kit && <ProjectKit kind={lesson.kit} project={project} done={done} />}

                <Quiz quiz={lesson.quiz} />

                {i < LESSONS.length - 1 && (
                  <Button variant="ghost" className="-ml-3" onClick={() => setOpen(LESSONS[i + 1].id)}>
                    Next lesson →
                  </Button>
                )}
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}

function Quiz({ quiz }: { quiz: Lesson['quiz'] }) {
  const [picked, setPicked] = useState<number>();
  return (
    <div className="rounded-lg border border-[#242428] bg-[#0d0d0f] p-3">
      <p className="text-sm font-medium text-gray-100">Quick check: {quiz.question}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {quiz.options.map((o, i) => (
          <Button key={o} variant="secondary" className={`!py-1.5 text-xs ${picked === i ? '!border-[#e84142]' : ''}`} aria-pressed={picked === i} onClick={() => setPicked(i)}>
            {o}
          </Button>
        ))}
      </div>
      {picked !== undefined && (
        <div className="mt-2">
          <Notice tone={picked === quiz.answer ? 'ok' : 'warn'}>
            {picked === quiz.answer ? 'Correct. ' : 'Not quite. '}
            {quiz.because}
          </Notice>
        </div>
      )}
    </div>
  );
}
