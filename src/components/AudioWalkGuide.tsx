import { useEffect, useState } from 'react'
import { TIMELINE_ITEMS } from '../data'

type PlaybackState = 'stopped' | 'playing' | 'paused'

export function AudioWalkGuide() {
  const [activeStop, setActiveStop] = useState(0)
  const [playbackState, setPlaybackState] =
    useState<PlaybackState>('stopped')
  const [error, setError] = useState('')
  const stop = TIMELINE_ITEMS[activeStop]
  const speechSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  const speakStop = (index: number) => {
    if (!speechSupported) {
      setError(
        'Audio narration is not available in this browser. You can still read each stop below.'
      )
      return
    }

    const item = TIMELINE_ITEMS[index]
    const utterance = new SpeechSynthesisUtterance(
      `${item.title}. ${item.text}`
    )
    utterance.lang = 'en-IN'
    utterance.rate = 0.94
    utterance.onend = () => {
      const nextStop = index + 1

      if (nextStop < TIMELINE_ITEMS.length) {
        setActiveStop(nextStop)
        speakStop(nextStop)
      } else {
        setPlaybackState('stopped')
      }
    }
    utterance.onerror = (event) => {
      if (event.error === 'canceled' || event.error === 'interrupted') {
        return
      }

      setPlaybackState('stopped')
      setError('Narration could not be played. Please try again.')
    }

    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
    setPlaybackState('playing')
    setError('')
  }

  const togglePlayback = () => {
    if (!speechSupported) {
      setError(
        'Audio narration is not available in this browser. You can still read each stop below.'
      )
      return
    }

    if (playbackState === 'playing') {
      window.speechSynthesis.pause()
      setPlaybackState('paused')
      return
    }

    if (playbackState === 'paused') {
      window.speechSynthesis.resume()
      setPlaybackState('playing')
      return
    }

    speakStop(activeStop)
  }

  const stopPlayback = () => {
    if (speechSupported) {
      window.speechSynthesis.cancel()
    }
    setPlaybackState('stopped')
  }

  const selectStop = (index: number) => {
    stopPlayback()
    setActiveStop(index)
    setError('')
  }

  const controlButtonStyle = {
    border: '1px solid rgba(255,255,255,0.24)',
    background: 'transparent',
    color: 'var(--cream)',
    padding: '12px 16px',
    fontFamily: 'var(--font-mono)',
    fontSize: '10px',
    letterSpacing: '1px',
    textTransform: 'uppercase' as const,
    cursor: 'pointer',
  }

  return (
    <section
      id="audio-guide"
      className="section"
      style={{
        background:
          'linear-gradient(145deg, var(--plum-deep), var(--ink))',
        color: 'var(--cream)',
      }}
    >
      <div className="container">
        <div
          style={{
            textAlign: 'center',
            maxWidth: '720px',
            margin: '0 auto var(--space-lg)',
          }}
        >
          <div
            className="label-teal"
            style={{ color: 'var(--mustard)', marginBottom: '18px' }}
          >
            HAMILTON STUDIOS · SELF-GUIDED AUDIO WALK
          </div>
          <h2
            className="heading-serif"
            style={{
              fontSize: 'clamp(38px, 6vw, 64px)',
              color: 'var(--cream)',
              marginBottom: '16px',
            }}
          >
            Hear the story as you walk
          </h2>
          <p
            style={{
              fontSize: '18px',
              color: 'rgba(255,248,238,0.72)',
            }}
          >
            Four narrated stops through Hamilton Studios’ history. Listen
            in sequence or choose a chapter, and follow along at your own
            pace.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
            gap: 'var(--space-md)',
            maxWidth: '1050px',
            margin: '0 auto',
          }}
        >
          <nav aria-label="Audio tour stops">
            {TIMELINE_ITEMS.map((item, index) => {
              const isActive = index === activeStop

              return (
                <button
                  key={item.year}
                  type="button"
                  aria-current={isActive ? 'step' : undefined}
                  onClick={() => selectStop(index)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '16px',
                    textAlign: 'left',
                    padding: '18px',
                    marginBottom: '10px',
                    border: `1px solid ${
                      isActive
                        ? 'rgba(245,184,0,0.72)'
                        : 'rgba(255,255,255,0.16)'
                    }`,
                    background: isActive
                      ? 'rgba(255,255,255,0.1)'
                      : 'rgba(255,255,255,0.035)',
                    color: 'var(--cream)',
                    cursor: 'pointer',
                  }}
                >
                  <span
                    style={{
                      minWidth: '54px',
                      color: 'var(--mustard)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '12px',
                    }}
                  >
                    {item.year}
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '19px',
                      lineHeight: 1.25,
                    }}
                  >
                    {item.title}
                  </span>
                </button>
              )
            })}
          </nav>

          <div
            style={{
              padding: 'clamp(22px, 4vw, 40px)',
              border: '1px solid rgba(255,255,255,0.16)',
              background: 'rgba(255,255,255,0.055)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '360px',
            }}
          >
            <div>
              <div
                className="label"
                style={{
                  color: 'var(--mustard)',
                  marginBottom: '18px',
                }}
              >
                STOP {activeStop + 1} OF {TIMELINE_ITEMS.length}
              </div>
              <h3
                className="heading-serif"
                style={{
                  color: 'var(--cream)',
                  fontSize: 'clamp(30px, 4vw, 42px)',
                  marginBottom: '16px',
                }}
              >
                {stop.title}
              </h3>
              <p
                aria-live="polite"
                style={{
                  color: 'rgba(255,248,238,0.78)',
                  fontSize: '17px',
                  lineHeight: 1.75,
                }}
              >
                {stop.text}
              </p>
            </div>

            <div style={{ marginTop: '28px' }}>
              <div
                role="progressbar"
                aria-label="Audio tour progress"
                aria-valuemin={1}
                aria-valuemax={TIMELINE_ITEMS.length}
                aria-valuenow={activeStop + 1}
                style={{
                  height: '3px',
                  background: 'rgba(255,255,255,0.18)',
                  marginBottom: '18px',
                }}
              >
                <div
                  style={{
                    width: `${
                      ((activeStop + 1) / TIMELINE_ITEMS.length) * 100
                    }%`,
                    height: '100%',
                    background: 'var(--mustard)',
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>

              <div
                role="group"
                aria-label="Audio narration controls"
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '10px',
                }}
              >
                <button
                  type="button"
                  onClick={togglePlayback}
                  style={{
                    ...controlButtonStyle,
                    borderColor: 'var(--terra)',
                    background: 'var(--terra)',
                  }}
                >
                  {playbackState === 'playing'
                    ? 'Pause narration'
                    : playbackState === 'paused'
                      ? 'Resume narration'
                      : 'Play tour'}
                </button>
                {playbackState !== 'stopped' && (
                  <button
                    type="button"
                    onClick={stopPlayback}
                    style={controlButtonStyle}
                  >
                    Stop
                  </button>
                )}
              </div>

              <p
                style={{
                  marginTop: '14px',
                  color: 'rgba(255,248,238,0.58)',
                  fontSize: '13px',
                }}
              >
                Narrated with your device’s built-in voice. Headphones
                recommended.
              </p>
              {error && (
                <p
                  role="status"
                  style={{
                    marginTop: '10px',
                    color: 'var(--terra-soft)',
                    fontSize: '14px',
                  }}
                >
                  {error}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
