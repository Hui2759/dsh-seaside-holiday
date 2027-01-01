/**
 * Browser half of 海滨假日 (Seaside Holiday).
 *
 * The file is an immediately-invoked function because the shell evaluates
 * client bundles as classic scripts. It registers one lazy module factory:
 *
 * - a document-level style link and a few stable semantic markers implement
 *   the theme without replacing React's app root;
 * - a `shell.overlay` registration draws the draggable chibi pet;
 * - a `settings.section` registration exposes the two on/off switches and a
 *   way to put a dragged pet back at its starting point.
 *
 * No app data is read: styling uses the same DOM the user already sees, and
 * the only requests are to the Host's read-only asset prefix.
 */
;(function () {
  window.__ModuleLoader__.load({
    id: 'dsh-seaside-holiday',
    factory(require) {
      const React = require('react')
      const h = React.createElement
      const { useCallback, useEffect, useRef, useState } = React

      const VERSION = '1.0.0'
      const CSS_URL = `/.dsh-seaside-holiday/theme.css?v=${VERSION}`
      const PET_URL = '/.dsh-seaside-holiday/assets/pet.webp'
      const NAMESPACE = 'seaside-holiday'
      const SETTINGS_KEY = 'seaside-holiday/settings'
      const POSITION_KEY = 'seaside-holiday/pet-pos'
      const RESET_EVENT = 'seaside-holiday/pet-reset'

      const DICT = {
        zh: {
          title: '海滨假日',
          settingsLabel: '海滨假日',
          settingsDescription: '晴日海岸正太主题。可以在这里决定是否显示主题桌宠和正太小男孩大头贴；桌宠也可以直接拖动。',
          showPet: '显示主题桌宠',
          showBighead: '显示大头贴与主题头像',
          resetPet: '把桌宠放回默认位置',
          petLabel: '海滨假日桌宠：单击打招呼，拖动可以换位置',
          line1: '海风正好，今天也一起加油吧～',
          line2: '捡到一片亮晶晶的贝壳，送给你！',
          line3: '看代码看累了，就去看看海吧。',
          line4: '今天的潮汐，是幸运潮汐！',
          line5: '要一起去吃刨冰吗？',
        },
        en: {
          title: 'Seaside Holiday',
          settingsLabel: 'Seaside Holiday',
          settingsDescription: 'A sunny seaside shota-boy theme. Control the theme pet and the big-head shota-boy stickers here; you can also drag the pet directly.',
          showPet: 'Show the theme pet',
          showBighead: 'Show big-head stickers and the theme avatar',
          resetPet: 'Reset the pet position',
          petLabel: 'Seaside Holiday pet: click to greet, drag to move',
          line1: 'The sea breeze is perfect—let’s do our best today!',
          line2: 'I found a shimmering shell for you!',
          line3: 'Tired of reading code? Take a moment to watch the sea.',
          line4: 'Today’s tide is a lucky tide!',
          line5: 'Want to go get shaved ice together?',
        },
      }

      const PET_LINES = ['line1', 'line2', 'line3', 'line4', 'line5']
      const DEFAULT_SETTINGS = Object.freeze({ pet: true, bighead: true })

      function readSettings() {
        try {
          const raw = window.localStorage.getItem(SETTINGS_KEY)
          if (!raw) return { ...DEFAULT_SETTINGS }
          const parsed = JSON.parse(raw)
          return {
            pet: typeof parsed?.pet === 'boolean' ? parsed.pet : DEFAULT_SETTINGS.pet,
            bighead: typeof parsed?.bighead === 'boolean' ? parsed.bighead : DEFAULT_SETTINGS.bighead,
          }
        } catch {
          return { ...DEFAULT_SETTINGS }
        }
      }

      function writeSettings(settings) {
        try {
          window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
        } catch {
          /* storage is optional: the switches still work for this mount */
        }
      }

      function readPosition() {
        try {
          const raw = window.localStorage.getItem(POSITION_KEY)
          if (!raw) return null
          const parsed = JSON.parse(raw)
          if (!Number.isFinite(parsed?.left) || !Number.isFinite(parsed?.top)) return null
          return { left: Math.round(parsed.left), top: Math.round(parsed.top) }
        } catch {
          return null
        }
      }

      function writePosition(position) {
        try {
          window.localStorage.setItem(POSITION_KEY, JSON.stringify(position))
        } catch {
          /* a transient position is still useful */
        }
      }

      function clearPosition() {
        try {
          window.localStorage.removeItem(POSITION_KEY)
        } catch {
          /* ignore */
        }
      }

      function createPrefs() {
        let current = readSettings()
        const listeners = new Set()
        return {
          get: () => current,
          set(patch) {
            current = {
              pet: typeof patch?.pet === 'boolean' ? patch.pet : current.pet,
              bighead: typeof patch?.bighead === 'boolean' ? patch.bighead : current.bighead,
            }
            writeSettings(current)
            for (const listener of listeners) listener()
          },
          subscribe(listener) {
            listeners.add(listener)
            return () => listeners.delete(listener)
          },
        }
      }

      function usePrefs(prefs) {
        const [settings, setSettings] = useState(() => prefs.get())
        useEffect(() => prefs.subscribe(() => setSettings(prefs.get())), [prefs])
        return settings
      }

      function usePetPosition() {
        const [position, setPosition] = useState(() => readPosition())
        useEffect(() => {
          const reset = () => setPosition(null)
          window.addEventListener(RESET_EVENT, reset)
          return () => window.removeEventListener(RESET_EVENT, reset)
        }, [])
        return [position, setPosition]
      }

      function createPet({ t, prefs }) {
        return function SeasideHolidayPet() {
          const settings = usePrefs(prefs)
          const [position, setPosition] = usePetPosition()
          const [bubble, setBubble] = useState(null)
          const [artLoaded, setArtLoaded] = useState(false)
          const lineRef = useRef(0)
          const dragRef = useRef(null)
          const hideTimerRef = useRef(null)
          const petRef = useRef(null)

          const hideBubble = useCallback(() => {
            if (hideTimerRef.current !== null) {
              window.clearTimeout(hideTimerRef.current)
              hideTimerRef.current = null
            }
            setBubble(null)
          }, [])

          const showNextLine = useCallback(() => {
            const key = PET_LINES[lineRef.current % PET_LINES.length]
            lineRef.current += 1
            if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current)
            setBubble(t(key))
            hideTimerRef.current = window.setTimeout(() => {
              hideTimerRef.current = null
              setBubble(null)
            }, 5200)
          }, [t])

          useEffect(() => () => {
            if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current)
          }, [])

          useEffect(() => {
            if (!settings.pet || !artLoaded) return undefined
            const timer = window.setTimeout(() => {
              if (prefs.get().pet) showNextLine()
            }, 1000)
            return () => window.clearTimeout(timer)
          }, [settings.pet, artLoaded, prefs, showNextLine])

          useEffect(() => {
            const clamp = () => {
              setPosition((current) => {
                if (!current || !petRef.current) return current
                const width = petRef.current.offsetWidth || 146
                const height = petRef.current.offsetHeight || 260
                const left = Math.max(0, Math.min(current.left, Math.max(0, window.innerWidth - width)))
                const top = Math.max(0, Math.min(current.top, Math.max(0, window.innerHeight - height)))
                return left === current.left && top === current.top ? current : { left, top }
              })
            }
            clamp()
            window.addEventListener('resize', clamp)
            return () => window.removeEventListener('resize', clamp)
          }, [setPosition, artLoaded])

          const onPointerDown = (event) => {
            if (event.pointerType === 'mouse' && event.button !== 0) return
            const rect = petRef.current?.getBoundingClientRect()
            if (!rect) return
            dragRef.current = {
              pointerId: event.pointerId,
              startX: event.clientX,
              startY: event.clientY,
              left: rect.left,
              top: rect.top,
              width: rect.width,
              height: rect.height,
              moved: false,
            }
            event.currentTarget.setPointerCapture?.(event.pointerId)
            event.preventDefault()
          }

          const onPointerMove = (event) => {
            const drag = dragRef.current
            if (!drag || drag.pointerId !== event.pointerId) return
            const dx = event.clientX - drag.startX
            const dy = event.clientY - drag.startY
            if (!drag.moved && Math.hypot(dx, dy) < 5) return
            drag.moved = true
            const left = Math.max(0, Math.min(drag.left + dx, Math.max(0, window.innerWidth - drag.width)))
            const top = Math.max(0, Math.min(drag.top + dy, Math.max(0, window.innerHeight - drag.height)))
            setPosition({ left: Math.round(left), top: Math.round(top) })
          }

          const onPointerUp = (event) => {
            const drag = dragRef.current
            if (!drag || drag.pointerId !== event.pointerId) return
            dragRef.current = null
            if (drag.moved) {
              const rect = petRef.current?.getBoundingClientRect()
              if (rect) writePosition({ left: Math.round(rect.left), top: Math.round(rect.top) })
            } else {
              showNextLine()
            }
          }

          const onPointerCancel = () => {
            dragRef.current = null
          }

          if (!settings.pet) return null

          const style = position
            ? { left: `${position.left}px`, top: `${position.top}px`, bottom: 'auto' }
            : undefined

          return h(
            'div',
            { className: 'seaside-holiday-pet', ref: petRef, style },
            bubble !== null
              ? h('div', { className: 'seaside-holiday-pet-bubble', role: 'status' }, bubble)
              : null,
            h(
              'button',
              {
                type: 'button',
                className: 'seaside-holiday-pet-art',
                'aria-label': t('petLabel'),
                title: t('petLabel'),
                onPointerDown,
                onPointerMove,
                onPointerUp,
                onPointerCancel,
                onDragStart: (event) => event.preventDefault(),
              },
              h('img', {
                src: PET_URL,
                alt: '',
                draggable: false,
                onLoad: () => setArtLoaded(true),
              }),
            ),
          )
        }
      }

      function createSettings({ t, prefs }) {
        return function SeasideHolidaySettings() {
          const settings = usePrefs(prefs)
          const toggle = (key) => prefs.set({ [key]: !settings[key] })
          return h(
            'div',
            { className: 'seaside-holiday-settings' },
            h('p', null, t('settingsDescription')),
            h(
              'div',
              { className: 'seaside-holiday-settings-row' },
              h(
                'label',
                null,
                h('input', {
                  type: 'checkbox',
                  checked: settings.pet,
                  onChange: () => toggle('pet'),
                }),
                h('span', null, t('showPet')),
              ),
            ),
            h(
              'div',
              { className: 'seaside-holiday-settings-row' },
              h(
                'label',
                null,
                h('input', {
                  type: 'checkbox',
                  checked: settings.bighead,
                  onChange: () => toggle('bighead'),
                }),
                h('span', null, t('showBighead')),
              ),
            ),
            h(
              'button',
              {
                type: 'button',
                onClick: () => {
                  clearPosition()
                  window.dispatchEvent(new Event(RESET_EVENT))
                },
              },
              t('resetPet'),
            ),
          )
        }
      }

      const TAG_ATTRS = [
        'data-seaside-frame',
        'data-seaside-sidebar',
        'data-seaside-center',
        'data-seaside-conversation',
        'data-seaside-header',
        'data-seaside-body',
      ]

      function setAttr(node, name) {
        if (node && !node.hasAttribute(name)) node.setAttribute(name, '')
      }

      function collectTargets() {
        const frame =
          document.querySelector('#root [data-slot="root"] > :first-child') ||
          document.querySelector('#root .mP3x-q_frame') ||
          document.querySelector('#root > div')

        const sidebar = document.querySelector('[data-slot="sidebar"] > :first-child')
        const center = frame?.querySelector(':scope > [class*="centerCol"]') || document.querySelector('#root [class*="centerCol"]')
        const conversationRoot =
          document.querySelector('[data-slot="main.conversation"] > :first-child') ||
          document.querySelector('[data-slot="main.conversation"]')
        const conversation = conversationRoot && conversationRoot.getAttribute('data-phase') !== null
          ? conversationRoot
          : document.querySelector('[data-slot="main.conversation"] > :first-child')
        const header =
          document.querySelector('[data-slot="conversation.session.header"]')?.closest('header') ||
          conversation?.querySelector(':scope > header') ||
          null
        const body =
          conversation?.querySelector('[data-conversation-content]') ||
          conversation?.querySelector(':scope > [class*="_body"]') ||
          null

        return { frame, sidebar, center, conversation, header, body }
      }

      function stamp(root, poster) {
        const targets = collectTargets()
        setAttr(targets.frame, 'data-seaside-frame')
        setAttr(targets.sidebar, 'data-seaside-sidebar')
        setAttr(targets.center, 'data-seaside-center')
        setAttr(targets.conversation, 'data-seaside-conversation')
        setAttr(targets.header, 'data-seaside-header')
        setAttr(targets.body, 'data-seaside-body')

        const phase = targets.conversation?.getAttribute('data-phase') === 'hero' ? 'hero' : 'chat'
        root.setAttribute('data-seaside-phase', phase)
        if (poster && !poster.isConnected) document.body.appendChild(poster)
      }

      function clearTags() {
        for (const attr of TAG_ATTRS) {
          for (const node of document.querySelectorAll(`[${attr}]`)) node.removeAttribute(attr)
        }
      }

      return {
        inject: ['slots'],
        apply(ctx) {
          const locale = ctx.get('locale')
          if (locale && typeof locale.register === 'function') {
            ctx.effect(() => {
              const disposers = [
                locale.register(NAMESPACE, 'zh', DICT.zh),
                locale.register(NAMESPACE, 'en', DICT.en),
              ]
              return () => disposers.forEach((dispose) => {
                if (typeof dispose === 'function') dispose()
              })
            })
          }

          const t = locale && typeof locale.bind === 'function'
            ? locale.bind(NAMESPACE)
            : (key) => DICT.zh[key] ?? key

          const root = document.documentElement
          const prefs = createPrefs()

          ctx.effect(() => {
            const link = document.createElement('link')
            link.rel = 'stylesheet'
            link.href = CSS_URL
            link.dataset.seasideHoliday = 'style'
            link.id = 'seaside-holiday-style'
            document.head.appendChild(link)
            root.setAttribute('data-seaside-holiday', '')

            const syncPrefs = () => {
              const settings = prefs.get()
              root.setAttribute('data-seaside-pet', settings.pet ? 'on' : 'off')
              root.setAttribute('data-seaside-bighead', settings.bighead ? 'on' : 'off')
            }
            syncPrefs()
            const unsubscribe = prefs.subscribe(syncPrefs)

            return () => {
              unsubscribe()
              link.remove()
              root.removeAttribute('data-seaside-holiday')
              root.removeAttribute('data-seaside-pet')
              root.removeAttribute('data-seaside-bighead')
              root.removeAttribute('data-seaside-phase')
            }
          })

          ctx.effect(() => {
            const poster = document.createElement('div')
            poster.id = 'seaside-holiday-poster'
            poster.setAttribute('aria-hidden', 'true')
            document.body.appendChild(poster)

            const schedule = () => {
              if (raf !== 0) return
              raf = window.requestAnimationFrame(() => {
                raf = 0
                stamp(root, poster)
              })
            }
            let raf = 0
            stamp(root, poster)

            const observer = new MutationObserver(schedule)
            observer.observe(document.body, {
              childList: true,
              subtree: true,
              attributes: true,
              attributeFilter: ['data-phase'],
            })
            schedule()

            return () => {
              observer.disconnect()
              if (raf !== 0) window.cancelAnimationFrame(raf)
              poster.remove()
              clearTags()
              root.removeAttribute('data-seaside-phase')
            }
          })

          const Pet = createPet({ t, prefs })
          const Settings = createSettings({ t, prefs })

          ctx.slots.inject('shell.overlay', () =>
            ctx.slots.register(
              { name: 'shell.overlay', id: 'seaside-holiday-pet', order: 58, label: () => t('title') },
              Pet,
            ),
          )

          ctx.slots.inject('settings.section', () =>
            ctx.slots.register(
              { name: 'settings.section', id: 'seaside-holiday', order: 34, label: () => t('settingsLabel') },
              Settings,
            ),
          )
        },
      }
    },
  })
})()
