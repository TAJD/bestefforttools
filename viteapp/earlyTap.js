;(function () {
  var MESSAGE = 'Waiting for the page to load. Your tap will run when it is ready.'
  var GIVE_UP_MS = 60000
  var pending = null
  var mark = null
  var status = null

  function blocked(button) {
    return button.disabled || button.getAttribute('aria-disabled') === 'true'
  }

  // Animated from script: an attribute or style on the button would be a hydration mismatch.
  function markPending(button) {
    if (mark) mark.cancel()
    mark = null
    if (!button.animate) return
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    var frame = { outline: '3px dashed rgb(var(--ring))', outlineOffset: '2px', opacity: 0.75 }
    mark = button.animate(
      [frame, { outline: frame.outline, outlineOffset: '2px', opacity: still ? 0.75 : 0.4 }],
      { duration: 700, iterations: Infinity, direction: 'alternate' }
    )
  }

  function locate(button) {
    return { button: button, index: buttons().indexOf(button), text: button.textContent }
  }

  function buttons() {
    return Array.prototype.slice.call(document.querySelectorAll('#root button'))
  }

  function resolve(tap) {
    if (tap.button.isConnected) return tap.button
    var replacement = buttons()[tap.index]
    return replacement && replacement.textContent === tap.text ? replacement : null
  }

  function announce() {
    if (status) return
    status = document.createElement('div')
    status.setAttribute('role', 'status')
    status.style.cssText =
      'position:fixed;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap'
    document.body.appendChild(status)
    var region = status
    setTimeout(function () {
      region.textContent = MESSAGE
    }, 100)
  }

  function onClick(event) {
    var button = event.target.closest && event.target.closest('#root button')
    if (!button || blocked(button)) return
    event.preventDefault()
    event.stopPropagation()
    pending = locate(button)
    markPending(button)
    announce()
  }

  function onError(event) {
    if (event.target.tagName === 'SCRIPT' && event.target.type === 'module') finish(false)
  }

  function finish(ready) {
    document.removeEventListener('click', onClick, true)
    window.removeEventListener('error', onError, true)
    clearTimeout(timer)
    if (mark) mark.cancel()
    if (status) status.remove()
    var button = ready && pending ? resolve(pending) : null
    pending = mark = status = null
    if (button && !blocked(button)) button.click()
  }

  document.addEventListener('click', onClick, true)
  window.addEventListener('error', onError, true)
  var timer = setTimeout(finish, GIVE_UP_MS)
  window.__appReady = finish
})()
