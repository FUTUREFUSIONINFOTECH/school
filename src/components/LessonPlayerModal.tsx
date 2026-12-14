import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Download,
  FileText,
  Film,
  Pause,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import { resolveLessonThumbnail } from '../data/seedData';
import { RecordedLesson } from '../types/school';
import { getYouTubeEmbedUrl, resolveUploadedVideoUrl } from '../utils/mediaStorage';

interface LessonPlayerModalProps {
  lesson: RecordedLesson;
  onClose: () => void;
}

export function LessonPlayerModal({ lesson, onClose }: LessonPlayerModalProps) {
  const [activeTab, setActiveTab] = useState<'video' | 'notes'>('video');
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [resolvedVideoSrc, setResolvedVideoSrc] = useState<string>(lesson.videoUrl);
  const [videoError, setVideoError] = useState<boolean>(false);
  const [thumbFailed, setThumbFailed] = useState<boolean>(false);

  useEffect(() => {
    setProgress(0);
    setIsPlaying(false);
    setVideoError(false);
    setThumbFailed(false);

    if (lesson.videoType !== 'mp4' || !lesson.videoUrl) {
      setResolvedVideoSrc(lesson.videoUrl);
      return;
    }

    let cancelled = false;
    let objectUrlToRevoke: string | null = null;

    resolveUploadedVideoUrl(lesson.videoUrl)
      .then(({ src, revoke }) => {
        if (cancelled) {
          if (revoke) URL.revokeObjectURL(src);
          return;
        }
        if (revoke) objectUrlToRevoke = src;
        setResolvedVideoSrc(src);
      })
      .catch(() => {
        if (!cancelled) setVideoError(true);
      });

    return () => {
      cancelled = true;
      if (objectUrlToRevoke) {
        URL.revokeObjectURL(objectUrlToRevoke);
      }
    };
  }, [lesson.id, lesson.videoType, lesson.videoUrl]);

  useEffect(() => {
    if (!isPlaying || lesson.videoType !== 'interactive') return;
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setIsPlaying(false);
          return 100;
        }
        return prev + 2;
      });
    }, 300);
    return () => clearInterval(timer);
  }, [isPlaying, lesson.videoType]);

  const activePointIndex = Math.min(
    Math.max(0, lesson.keyPoints.length - 1),
    Math.floor((progress / 100) * Math.max(1, lesson.keyPoints.length))
  );

  const handleDownloadNotes = () => {
    if (lesson.pdfFileUrl) {
      const a = document.createElement('a');
      a.href = lesson.pdfFileUrl;
      a.download = lesson.pdfTitle || 'study-notes.pdf';
      a.click();
      return;
    }
    const content = `${lesson.subject} - Unit ${lesson.unitNumber}: ${lesson.unitTitle}\nTopic: ${lesson.topicTitle}\nTeacher: ${lesson.teacherName}\n\n${lesson.pdfContent}\n\nKey Takeaways:\n${lesson.keyPoints.map((kp, i) => `${i + 1}. ${kp}`).join('\n')}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = lesson.pdfTitle.replace(/\.pdf$/i, '') + '.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const thumbnailSrc = resolveLessonThumbnail(lesson.thumbnailUrl, lesson.subject);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col shadow-xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-blue-700 truncate">
              {lesson.className} · {lesson.subject} · Unit {lesson.unitNumber}: {lesson.unitTitle}
            </p>
            <h2 className="text-lg font-bold text-slate-900 truncate">{lesson.topicTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lesson viewer"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="px-6 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('video')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                activeTab === 'video' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              <span>Recorded Video ({lesson.duration})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('notes')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                activeTab === 'notes' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Study Notes & PDF</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadNotes}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Notes</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'video' ? (
            <div className="space-y-5">
              {lesson.videoType === 'youtube' && lesson.videoUrl ? (
                <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
                  <iframe
                    src={getYouTubeEmbedUrl(lesson.videoUrl)}
                    title={lesson.topicTitle}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
              ) : lesson.videoType === 'mp4' && resolvedVideoSrc && !videoError ? (
                <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
                  <video
                    src={resolvedVideoSrc}
                    controls
                    playsInline
                    preload="metadata"
                    poster={thumbnailSrc}
                    onError={() => setVideoError(true)}
                    className="w-full h-full"
                  />
                </div>
              ) : lesson.videoType === 'mp4' && videoError ? (
                <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-900 text-white border border-slate-200 flex flex-col items-center justify-center p-6 text-center space-y-2">
                  <Film className="w-9 h-9 text-slate-400" />
                  <p className="text-sm font-bold">Video file unavailable in this browser session</p>
                  <p className="text-xs text-slate-300 max-w-md">
                    Re-upload the video from the Teacher portal or paste a hosted MP4 / YouTube link so all students can stream it on deployment.
                  </p>
                </div>
              ) : (
                <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-900 text-white">
                  <div className="relative aspect-video w-full overflow-hidden">
                    {!thumbFailed ? (
                      <img
                        src={thumbnailSrc}
                        alt={lesson.topicTitle}
                        referrerPolicy="no-referrer"
                        onError={() => setThumbFailed(true)}
                        className="w-full h-full object-cover opacity-45"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-slate-800 via-blue-950 to-slate-900" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent p-6 flex flex-col justify-between">
                      <div className="flex items-center justify-between text-xs text-slate-300">
                        <span>Instructor: {lesson.teacherName}</span>
                        <span className="tabular-nums">Duration {lesson.duration}</span>
                      </div>

                      <div className="max-w-2xl space-y-3">
                        <p className="text-xs font-semibold text-teal-300">
                          Chapter Slide {activePointIndex + 1} of {Math.max(1, lesson.keyPoints.length)}
                        </p>
                        <h3 className="text-xl sm:text-2xl font-bold leading-snug">
                          {lesson.keyPoints[activePointIndex] || lesson.topicTitle}
                        </h3>
                        <p className="text-sm text-slate-300">{lesson.summary}</p>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Scrubber & Playback Bar */}
                  <div className="px-5 py-3.5 bg-slate-950 flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      className="px-3.5 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-lg flex items-center gap-1.5 cursor-pointer"
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{isPlaying ? 'Pause' : 'Play Lesson'}</span>
                    </button>

                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={progress}
                      onChange={(e) => setProgress(Number(e.target.value))}
                      aria-label="Lesson playback timeline"
                      className="flex-1 accent-blue-500 cursor-pointer"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        setProgress(0);
                        setIsPlaying(false);
                      }}
                      aria-label="Restart lesson"
                      className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 mb-2">Lesson Summary</h4>
                  <p className="text-sm text-slate-600 leading-relaxed">{lesson.summary}</p>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 mb-2">Unit Key Points</h4>
                  <ul className="space-y-2">
                    {lesson.keyPoints.map((point, idx) => (
                      <li key={idx} className="text-sm text-slate-700 flex items-start gap-2">
                        <span className="font-mono text-xs font-semibold text-blue-700 mt-0.5 tabular-nums">
                          0{idx + 1}.
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="flex items-center gap-3">
                  <BookOpen className="w-5 h-5 text-teal-700" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">{lesson.pdfTitle}</p>
                    <p className="text-xs text-slate-500">
                      Prepared by {lesson.teacherName} · Uploaded {lesson.createdAt}
                    </p>
                  </div>
                </div>
              </div>

              {lesson.pdfFileUrl && lesson.pdfFileUrl.startsWith('data:application/pdf') ? (
                <iframe
                  src={lesson.pdfFileUrl}
                  title={lesson.pdfTitle}
                  className="w-full h-96 border border-slate-200 rounded-xl"
                />
              ) : (
                <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700 bg-white border border-slate-200 rounded-xl p-6 leading-relaxed">
                  {lesson.pdfContent}
                </pre>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
