import { useState, useRef, useCallback, useEffect } from 'react'

/* ── Constants ───────────────────────────────────────────────────────────────── */
const CLASS_NAMES = [
  'airplane','automobile','bird','cat','deer',
  'dog','frog','horse','ship','truck'
]
const CLASS_EMOJIS = {
  airplane:'✈️', automobile:'🚗', bird:'🐦', cat:'🐱', deer:'🦌',
  dog:'🐶', frog:'🐸', horse:'🐴', ship:'🚢', truck:'🚛'
}

/* ── Tiny hook: window width ─────────────────────────────────────────────────── */
function useWidth() {
  const [w, setW] = useState(typeof window !== 'undefined' ? window.innerWidth : 1024)
  useEffect(() => {
    const fn = () => setW(window.innerWidth)
    window.addEventListener('resize', fn)
    return () => window.removeEventListener('resize', fn)
  }, [])
  return w
}

/* ── Confidence colour ───────────────────────────────────────────────────────── */
const confColor = pct =>
  pct >= 75 ? 'var(--success)' : pct >= 45 ? 'var(--primary)' : 'var(--danger)'

/* ════════════════════════════════════════════════════════════════════════════════
   HEADER
═══════════════════════════════════════════════════════════════════════════════ */
function Header({ tab, setTab }) {
  const w = useWidth()
  const mobile = w < 520

  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(11,14,20,.92)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border)',
    }}>
      <div style={{
        maxWidth: 960, margin: '0 auto',
        padding: mobile ? '0 16px' : '0 24px',
        height: mobile ? 52 : 60,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: 12,
      }}>

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <div style={{
            width: mobile ? 30 : 36, height: mobile ? 30 : 36,
            borderRadius: 10, flexShrink: 0,
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: mobile ? 16 : 19, boxShadow: 'var(--glow-primary)',
          }}>🧠</div>
          <div>
            <div style={{
              fontFamily: 'var(--mono)', fontWeight: 700,
              fontSize: mobile ? 13 : 15, letterSpacing: '-.01em',
              lineHeight: 1.1,
            }}>
              CIFAR<span style={{ color: 'var(--primary)' }}>-10</span>
            </div>
            {!mobile && (
              <div style={{ fontSize: 10, color: 'var(--muted)', letterSpacing: '.05em' }}>
                IMAGE CLASSIFIER
              </div>
            )}
          </div>
        </div>

        {/* Nav */}
        <nav style={{
          display: 'flex', gap: 2,
          background: 'var(--surface)', borderRadius: 10, padding: 3,
        }}>
          {[['classify','🔍 Classify']].map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)} style={{
              background: tab === id ? 'var(--secondary)' : 'transparent',
              border: 'none',
              color: tab === id ? '#fff' : 'var(--text2)',
              borderRadius: 7, padding: mobile ? '5px 10px' : '6px 16px',
              fontFamily: 'var(--sans)', fontWeight: 600,
              fontSize: mobile ? 12 : 13, cursor: 'pointer',
              transition: 'all .2s',
              boxShadow: tab === id ? 'var(--glow-secondary)' : 'none',
            }}>
              {mobile ? id === 'classify' ? '🔍' : 'ℹ️' : label}
            </button>
          ))}
        </nav>

        {/* Badge */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: 'rgba(255,193,7,.1)', border: '1px solid rgba(255,193,7,.3)',
          borderRadius: 100, padding: mobile ? '4px 10px' : '5px 14px',
          flexShrink: 0,
        }}>
          <span style={{
            width: 7, height: 7, borderRadius: '50%',
            background: 'var(--success)', display: 'inline-block',
            boxShadow: '0 0 6px var(--success)',
          }} />
          <span style={{
            fontFamily: 'var(--mono)', fontSize: mobile ? 10 : 11,
            color: 'var(--primary)', fontWeight: 700, letterSpacing: '.04em',
            whiteSpace: 'nowrap',
          }}>
            {mobile ? 'LIVE' : 'MODEL LIVE'}
          </span>
        </div>
      </div>
    </header>
  )
}

/* ════════════════════════════════════════════════════════════════════════════════
   DROPZONE
═══════════════════════════════════════════════════════════════════════════════ */
function Dropzone({ onFile, loading, preview }) {
  const [drag, setDrag] = useState(false)
  const ref = useRef()
  const w   = useWidth()
  const mobile = w < 520

  const handle = useCallback(file => {
    if (file?.type.startsWith('image/')) onFile(file)
  }, [onFile])

  if (loading) return (
    <div style={{ padding: mobile ? '48px 20px' : '72px 40px', textAlign: 'center' }}>
      {preview && (
        <img src={preview} alt="" style={{
          width: 90, height: 90, objectFit: 'cover', borderRadius: 14,
          border: '2px solid var(--border2)', margin: '0 auto 24px',
          display: 'block', opacity: .5, filter: 'blur(1px)',
        }} />
      )}
      <div style={{
        width: 40, height: 40,
        border: '3px solid var(--border2)',
        borderTopColor: 'var(--primary)',
        borderRadius: '50%',
        animation: 'spin .8s linear infinite',
        margin: '0 auto 18px',
      }} />
      <p style={{ fontFamily: 'var(--mono)', color: 'var(--text2)', fontSize: 14, fontWeight: 700 }}>
        Classifying image…
      </p>
      <p style={{ color: 'var(--muted)', fontSize: 12, marginTop: 4 }}>
        Resize → Normalize → MobileNetV2 → Softmax
      </p>
    </div>
  )

  return (
    <div
      onDragOver={e => { e.preventDefault(); setDrag(true) }}
      onDragLeave={() => setDrag(false)}
      onDrop={e => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files[0]) }}
      onClick={() => ref.current?.click()}
      style={{
        padding: mobile ? '44px 20px' : '72px 48px',
        textAlign: 'center', cursor: 'pointer',
        border: `2px dashed ${drag ? 'var(--primary)' : 'var(--border2)'}`,
        borderRadius: 'var(--r-xl)',
        background: drag ? 'rgba(255,193,7,.05)' : 'transparent',
        transition: 'all .2s',
      }}
    >
      <input ref={ref} type="file" accept="image/*" className="sr-only"
        onChange={e => handle(e.target.files[0])} />

      {/* Icon */}
      <div style={{
        width: mobile ? 64 : 80, height: mobile ? 64 : 80,
        borderRadius: 20, margin: '0 auto 20px',
        background: drag ? 'rgba(255,193,7,.15)' : 'var(--surface2)',
        border: `2px solid ${drag ? 'var(--primary)' : 'var(--border)'}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: mobile ? 28 : 36,
        transition: 'all .2s',
        transform: drag ? 'scale(1.07)' : 'scale(1)',
        boxShadow: drag ? 'var(--glow-primary)' : 'none',
      }}>
        {drag ? '🎯' : '🖼️'}
      </div>

      <h2 style={{
        fontSize: mobile ? 18 : 22, fontWeight: 800,
        letterSpacing: '-.02em', marginBottom: 8,
      }}>
        {drag ? 'Release to classify' : 'Drop your image here'}
      </h2>
      <p style={{ color: 'var(--text2)', fontSize: mobile ? 13 : 15, marginBottom: 24 }}>
        or tap to browse · PNG, JPG, WEBP
      </p>

      <button
        onClick={e => { e.stopPropagation(); ref.current?.click() }}
        style={{
          background: 'var(--primary)',
          color: '#000',
          border: 'none', borderRadius: 'var(--r)',
          padding: mobile ? '11px 28px' : '13px 36px',
          fontWeight: 800, fontSize: mobile ? 14 : 15,
          cursor: 'pointer', letterSpacing: '.01em',
          boxShadow: 'var(--glow-primary)',
          transition: 'all .2s',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary-dark)'; e.currentTarget.style.transform = 'translateY(-1px)' }}
        onMouseLeave={e => { e.currentTarget.style.background = 'var(--primary)'; e.currentTarget.style.transform = 'none' }}
      >
        Select Image
      </button>

      <p style={{ marginTop: 18, fontSize: 12, color: 'var(--muted)' }}>
        Best results with clear single-subject photos
      </p>
    </div>
  )
}

/* ════════════════════════════════════════════════════════════════════════════════
   PROBABILITY BAR
═══════════════════════════════════════════════════════════════════════════════ */
function ProbBar({ name, emoji, value, isWinner, delay }) {
  const [w, setW] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => setW(value), 60 + delay)
    return () => clearTimeout(t)
  }, [value, delay])

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '7px 0',
      opacity: isWinner ? 1 : 0.65,
    }}>
      <span style={{ fontSize: 18, width: 26, textAlign: 'center', flexShrink: 0 }}>{emoji}</span>
      <span style={{
        fontFamily: 'var(--mono)', fontSize: 12, fontWeight: isWinner ? 700 : 400,
        color: isWinner ? 'var(--text)' : 'var(--text2)',
        width: 82, flexShrink: 0, textTransform: 'capitalize',
      }}>{name}</span>
      <div style={{
        flex: 1, height: 6, background: 'var(--surface2)',
        borderRadius: 4, overflow: 'hidden',
      }}>
        <div style={{
          width: `${w}%`, height: '100%', borderRadius: 4,
          background: isWinner
            ? 'linear-gradient(90deg, var(--primary), var(--secondary))'
            : 'var(--border2)',
          transition: `width .55s cubic-bezier(.22,1,.36,1) ${delay}ms`,
          boxShadow: isWinner ? 'var(--glow-primary)' : 'none',
        }} />
      </div>
      <span style={{
        fontFamily: 'var(--mono)', fontSize: 12, fontWeight: isWinner ? 700 : 400,
        color: isWinner ? confColor(value) : 'var(--muted)',
        width: 44, textAlign: 'right', flexShrink: 0,
      }}>{value.toFixed(1)}%</span>
    </div>
  )
}

/* ════════════════════════════════════════════════════════════════════════════════
   RESULT PANEL
═══════════════════════════════════════════════════════════════════════════════ */
function ResultPanel({ result, preview, onReset }) {
  const [showAll, setShowAll] = useState(false)
  const w      = useWidth()
  const mobile = w < 640

  const { predicted_class, emoji, confidence, top5, all } = result
  const list = showAll ? all : top5

  const confBg = confidence >= 75
    ? 'rgba(34,197,94,.12)' : confidence >= 45
    ? 'rgba(255,193,7,.12)' : 'rgba(239,68,68,.12)'
  const confBorder = confidence >= 75
    ? 'rgba(34,197,94,.4)' : confidence >= 45
    ? 'rgba(255,193,7,.4)' : 'rgba(239,68,68,.4)'

  return (
    <div className="fade-in" style={{
      display: 'grid',
      gridTemplateColumns: mobile ? '1fr' : '220px 1fr',
    }}>

      {/* ── Left: image + verdict ─────────────────────────────────────────── */}
      <div style={{
        padding: mobile ? '24px 20px 0' : '32px 24px',
        borderRight: mobile ? 'none' : '1px solid var(--border)',
        borderBottom: mobile ? '1px solid var(--border)' : 'none',
        display: 'flex',
        flexDirection: mobile ? 'row' : 'column',
        alignItems: 'center',
        gap: mobile ? 16 : 20,
        background: 'rgba(13,110,253,.03)',
        paddingBottom: mobile ? 20 : 32,
      }}>
        {/* Photo */}
        <div style={{
          width: mobile ? 90 : 150, height: mobile ? 90 : 150,
          flexShrink: 0, borderRadius: mobile ? 12 : 16,
          overflow: 'hidden',
          border: '3px solid var(--primary)',
          boxShadow: 'var(--glow-primary)',
        }}>
          <img src={preview} alt="classified"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>

        {/* Verdict */}
        <div style={{ textAlign: mobile ? 'left' : 'center', flex: mobile ? 1 : 'unset' }}>
          <div style={{ fontSize: mobile ? 32 : 44, lineHeight: 1, marginBottom: 6 }}>
            {emoji}
          </div>
          <div style={{
            fontWeight: 800, fontSize: mobile ? 18 : 22,
            letterSpacing: '-.02em', marginBottom: 10,
            textTransform: 'capitalize',
          }}>
            {predicted_class}
          </div>
          <div style={{
            display: 'inline-block',
            background: confBg, border: `1px solid ${confBorder}`,
            borderRadius: 100, padding: '4px 14px',
            fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 700,
            color: confColor(confidence),
          }}>
            {confidence.toFixed(2)}% confidence
          </div>
        </div>
      </div>

      {/* ── Right: probability bars ────────────────────────────────────────── */}
      <div style={{ padding: mobile ? '20px' : '28px 28px 24px' }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', marginBottom: 16,
        }}>
          <span style={{
            fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 700,
            color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.08em',
          }}>Class Probabilities</span>
          <button onClick={() => setShowAll(v => !v)} style={{
            background: 'var(--surface2)', border: '1px solid var(--border)',
            color: 'var(--text2)', borderRadius: 6, padding: '4px 10px',
            fontFamily: 'var(--mono)', fontSize: 11, cursor: 'pointer',
            transition: 'border-color .2s',
          }}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--secondary)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
          >
            {showAll ? 'Top 5' : 'All 10'}
          </button>
        </div>

        {list.map((item, i) => (
          <ProbBar key={item.class}
            name={item.class} emoji={item.emoji || CLASS_EMOJIS[item.class]}
            value={item.probability}
            isWinner={item.class === predicted_class}
            delay={i * 40}
          />
        ))}

        {/* Confidence note */}
        <div style={{
          marginTop: 16, padding: '12px 14px',
          background: 'var(--surface2)', borderRadius: 10,
          border: '1px solid var(--border)',
          fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--muted)', lineHeight: 1.7,
        }}>
          {confidence >= 85
            ? '✅ High confidence — model is certain.'
            : confidence >= 60
            ? '🟡 Moderate confidence — likely correct.'
            : '🔴 Low confidence — try a clearer image.'}
          <br />
          CIFAR-10 · 32×32 input
        </div>

        {/* Reset */}
        <button onClick={onReset} style={{
          marginTop: 14, width: '100%',
          background: 'transparent', border: '1px solid var(--border)',
          color: 'var(--text2)', borderRadius: 'var(--r)',
          padding: '10px', fontWeight: 600, fontSize: 14,
          cursor: 'pointer', transition: 'all .2s',
        }}
          onMouseEnter={e => {
            e.currentTarget.style.borderColor = 'var(--secondary)'
            e.currentTarget.style.color = 'var(--text)'
            e.currentTarget.style.background = 'rgba(13,110,253,.08)'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.borderColor = 'var(--border)'
            e.currentTarget.style.color = 'var(--text2)'
            e.currentTarget.style.background = 'transparent'
          }}
        >
          ← Try Another Image
        </button>
      </div>
    </div>
  )
}

/* ════════════════════════════════════════════════════════════════════════════════
   CLASS CHIPS
═══════════════════════════════════════════════════════════════════════════════ */
function ClassChips() {
  const w = useWidth()
  const mobile = w < 480
  return (
    <div style={{ marginTop: 24, textAlign: 'center' }}>
      <p style={{
        fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--muted)',
        textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: 12,
      }}>10 recognisable classes</p>
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center',
      }}>
        {CLASS_NAMES.map(c => (
          <span key={c} style={{
            display: 'flex', alignItems: 'center', gap: 5,
            background: 'var(--surface2)', border: '1px solid var(--border)',
            borderRadius: 100, padding: mobile ? '4px 10px' : '5px 14px',
            fontSize: mobile ? 11 : 13, color: 'var(--text2)',
            fontWeight: 500,
          }}>
            <span>{CLASS_EMOJIS[c]}</span>{c}
          </span>
        ))}
      </div>
    </div>
  )
}

/* ════════════════════════════════════════════════════════════════════════════════
   ABOUT PAGE
═══════════════════════════════════════════════════════════════════════════════ */
function AboutPage() {
  const w      = useWidth()
  const mobile = w < 600

  const Row = ({ label, value }) => (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
      padding: '10px 0', borderBottom: '1px solid var(--border)',
      gap: 12, flexWrap: 'wrap',
    }}>
      <span style={{ color: 'var(--text2)', fontSize: 14, flexShrink: 0 }}>{label}</span>
      <span style={{ fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--text)', textAlign: 'right' }}>{value}</span>
    </div>
  )

  const Section = ({ title, children }) => (
    <div style={{ marginBottom: 28 }}>
      <h3 style={{
        fontFamily: 'var(--mono)', fontSize: 10, fontWeight: 700,
        color: 'var(--primary)', textTransform: 'uppercase',
        letterSpacing: '.1em', marginBottom: 12,
        borderBottom: '1px solid var(--border)', paddingBottom: 8,
      }}>{title}</h3>
      {children}
    </div>
  )

  return (
    <div className="fade-up" style={{ maxWidth: 660, margin: '0 auto' }}>
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 'var(--r-xl)', padding: mobile ? '24px 20px' : '36px 32px',
      }}>
        <div style={{ marginBottom: 28 }}>
          <h2 style={{ fontWeight: 800, fontSize: mobile ? 20 : 24, letterSpacing: '-.02em', marginBottom: 6 }}>
            About this Classifier
          </h2>
          <p style={{ color: 'var(--text2)', fontSize: 14 }}>
            CIFAR-10 Image Classifier
          </p>
        </div>

        <Section title="Model Performance">
          <Row label="Architecture"    value="MobileNetV2 + Custom Head" />
          <Row label="Training method" value="Transfer Learning (ImageNet → CIFAR-10)" />
          <Row label="Test Accuracy"   value="> 82.81%" />
          <Row label="Parameters"      value="~2.42M" />
          <Row label="Model size"      value="~23 MB" />
          <Row label="Input size"      value="32 × 32 × 3 (RGB)" />
          <Row label="Output"          value="Softmax · 10 classes" />
        </Section>

        <Section title="Training Config">
          <Row label="Base model"       value="MobileNetV2 (ImageNet pretrained)" />
          <Row label="Phase 1"          value="Frozen base · Train head · 10 epochs" />
          <Row label="Phase 2"          value="Fine-tune top 30 layers · up to 20 epochs" />
          <Row label="Optimizer"        value="Adam (lr=1e-3 → 1e-5)" />
          <Row label="Loss"             value="Categorical Cross-Entropy" />
          <Row label="Augmentation"     value="Flip, shift ±10%, zoom ±10%" />
          <Row label="Regularization"   value="Dropout(0.3) + EarlyStopping" />
        </Section>

        <Section title="Dataset — CIFAR-10">
          <Row label="Train images"  value="50,000" />
          <Row label="Test images"   value="10,000" />
          <Row label="Image size"    value="32 × 32 pixels (RGB)" />
          <Row label="Classes"       value="10 object categories" />
          <Row label="Normalization" value="÷ 255 → [0.0, 1.0]" />
        </Section>

        <Section title="Classes">
          <div style={{
            display: 'grid',
            gridTemplateColumns: mobile ? 'repeat(2, 1fr)' : 'repeat(5, 1fr)',
            gap: 8, marginTop: 4,
          }}>
            {CLASS_NAMES.map(c => (
              <div key={c} style={{
                background: 'var(--surface2)', border: '1px solid var(--border)',
                borderRadius: 'var(--r-sm)', padding: '10px 8px', textAlign: 'center',
              }}>
                <div style={{ fontSize: 22, marginBottom: 4 }}>{CLASS_EMOJIS[c]}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)', textTransform: 'capitalize' }}>{c}</div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="How It Works">
          {[
            ['Upload', 'Choose or drag any image — PNG, JPG, or WEBP'],
            ['Preprocess', 'Image is resized to 32×32 and normalized to [0,1] on the server'],
            ['Inference', 'MobileNetV2 extracts features → Dense head outputs 10 probabilities'],
            ['Result', 'Top class and full probability breakdown are returned instantly'],
          ].map(([step, desc]) => (
            <div key={step} style={{
              display: 'flex', gap: 14, padding: '10px 0',
              borderBottom: '1px solid var(--border)',
            }}>
              <span style={{
                fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 700,
                color: 'var(--secondary)', flexShrink: 0, width: 72,
              }}>{step}</span>
              <span style={{ fontSize: 14, color: 'var(--text2)' }}>{desc}</span>
            </div>
          ))}
        </Section>
      </div>
    </div>
  )
}

/* ════════════════════════════════════════════════════════════════════════════════
   ERROR STATE
═══════════════════════════════════════════════════════════════════════════════ */
function ErrorState({ msg, onReset }) {
  return (
    <div style={{ padding: '60px 32px', textAlign: 'center' }}>
      <div style={{ fontSize: 48, marginBottom: 14 }}>⚠️</div>
      <h3 style={{ fontWeight: 700, marginBottom: 8, color: 'var(--danger)', fontSize: 18 }}>
        Prediction failed
      </h3>
      <p style={{ color: 'var(--text2)', maxWidth: 360, margin: '0 auto 24px', fontSize: 14 }}>
        {msg}
      </p>
      <button onClick={onReset} style={{
        background: 'var(--secondary)', color: '#fff',
        border: 'none', borderRadius: 'var(--r)',
        padding: '10px 28px', fontWeight: 700, fontSize: 14,
        cursor: 'pointer', boxShadow: 'var(--glow-secondary)',
      }}>
        Try Again
      </button>
    </div>
  )
}

/* ════════════════════════════════════════════════════════════════════════════════
   STATS BAR
═══════════════════════════════════════════════════════════════════════════════ */
function StatsBar() {
  const w      = useWidth()
  const mobile = w < 480

  const stats = []

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: mobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
      gap: 12, marginBottom: 28,
    }}>
      {stats.map(s => (
        <div key={s.label} style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--r)', padding: mobile ? '14px 12px' : '16px',
          textAlign: 'center', transition: 'border-color .2s',
        }}
          onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
        >
          <div style={{ fontSize: 22, marginBottom: 4 }}>{s.icon}</div>
          <div style={{
            fontFamily: 'var(--mono)', fontWeight: 700, fontSize: mobile ? 15 : 18,
            color: 'var(--primary)', lineHeight: 1.1, marginBottom: 4,
          }}>{s.value}</div>
          <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.06em' }}>
            {s.label}
          </div>
        </div>
      ))}
    </div>
  )
}

/* ════════════════════════════════════════════════════════════════════════════════
   MAIN APP
═══════════════════════════════════════════════════════════════════════════════ */
export default function App() {
  const [tab,     setTab]     = useState('classify')
  const [phase,   setPhase]   = useState('idle')  // idle | loading | result | error
  const [preview, setPreview] = useState(null)
  const [result,  setResult]  = useState(null)
  const [errMsg,  setErrMsg]  = useState('')
  const w      = useWidth()
  const mobile = w < 480

  const handleFile = useCallback(async file => {
    const url = URL.createObjectURL(file)
    setPreview(url)
    setPhase('loading')
    setResult(null)
    setErrMsg('')

    try {
      const form = new FormData()
      form.append('image', file)
      const res  = await fetch('/api/predict', { method: 'POST', body: form })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || `Server error ${res.status}`)
      setResult(data)
      setPhase('result')
    } catch (e) {
      setErrMsg(e.message)
      setPhase('error')
    }
  }, [])

  const reset = () => { setPhase('idle'); setPreview(null); setResult(null); setErrMsg('') }

  return (
    <div style={{ position: 'relative', zIndex: 1, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header tab={tab} setTab={setTab} />

      <main style={{
        flex: 1,
        maxWidth: 960, width: '100%',
        margin: '0 auto',
        padding: mobile ? '24px 16px 60px' : '40px 24px 80px',
      }}>

        {/* ── CLASSIFY TAB ─────────────────────────────────────────────────── */}
        {tab === 'classify' && (
          <div className="fade-up">

            {/* Hero */}
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                background: 'rgba(13,110,253,.1)', border: '1px solid rgba(13,110,253,.3)',
                borderRadius: 100, padding: '6px 18px', marginBottom: 16,
                fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--secondary)',
                fontWeight: 700, letterSpacing: '.07em', textTransform: 'uppercase',
              }}>
                <span style={{
                  width: 7, height: 7, borderRadius: '50%',
                  background: 'var(--success)', display: 'inline-block',
                  boxShadow: '0 0 6px var(--success)',
                  animation: 'pulse 2s ease infinite',
                }} />
                CIFAR-10 · Live
              </div>

              <h1 style={{
                fontWeight: 800,
                fontSize: mobile ? 'clamp(1.6rem, 7vw, 2rem)' : 'clamp(2rem, 4vw, 2.8rem)',
                letterSpacing: '-.03em', lineHeight: 1.1, marginBottom: 12,
              }}>
                CIFAR-10{' '}
                <span style={{
                  background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                }}>Image Classifier</span>
              </h1>
              <p style={{
                color: 'var(--text2)', fontSize: mobile ? 14 : 16,
                maxWidth: 480, margin: '0 auto',
              }}>
                Upload any image and the CNN will identify which of the{' '}
                <strong style={{ color: 'var(--text)' }}>10 CIFAR-10 classes</strong>{' '}
                it belongs to — instantly.
              </p>
            </div>

            {/* Stats */}
            <StatsBar />

            {/* Main card */}
            <div style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--r-xl)',
              overflow: 'hidden',
              boxShadow: 'var(--shadow)',
            }}>
              {phase === 'idle' || phase === 'loading'
                ? <Dropzone onFile={handleFile} loading={phase === 'loading'} preview={preview} />
                : phase === 'error'
                ? <ErrorState msg={errMsg} onReset={reset} />
                : <ResultPanel result={result} preview={preview} onReset={reset} />
              }
            </div>

            {/* Class chips */}
            {phase === 'idle' && <ClassChips />}
          </div>
        )}

        {/* ── ABOUT TAB ────────────────────────────────────────────────────── */}
        {tab === 'about' && <AboutPage />}
      </main>

      {/* ── FOOTER ───────────────────────────────────────────────────────── */}
      <footer style={{
        borderTop: '1px solid var(--border)',
        padding: mobile ? '16px' : '20px 24px',
        textAlign: 'center',
      }}>
        <p style={{
          fontFamily: 'var(--mono)', fontSize: 11,
          color: 'var(--muted)', letterSpacing: '.04em',
        }}>
          Trained on CIFAR-10 · Deployed by{' '}
          <span style={{ color: 'var(--primary)' }}>Al Jarreau Ditchon</span> ·{' '}
          BSCS 3-B @ {' '}
          <span style={{ color: 'var(--secondary)' }}>ISATU</span>
        </p>
      </footer>
    </div>
  )
}
