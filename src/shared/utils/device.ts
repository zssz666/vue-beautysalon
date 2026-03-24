/**
 * 设备类型检测工具
 * 用于在入口处判断访问设备，自动分流到移动端或PC管理后台
 */

export function isMobile(): boolean {
  // 方式1：UserAgent 检测
  const ua = navigator.userAgent.toLowerCase()
  const isMobileUA = /(mobile|android|iphone|ipad|phone|microMessenger)/i.test(ua)

  // 方式2：屏幕宽度备用检测（平板横竖屏边界）
  const isNarrowScreen = window.innerWidth <= 768

  // 方式3：触摸能力检测（辅助判断）
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0

  return isMobileUA || (isNarrowScreen && isTouchDevice)
}

export function isDesktop(): boolean {
  return !isMobile()
}

/**
 * 是否在微信内置浏览器中
 */
export function isWechat(): boolean {
  return /MicroMessenger/i.test(navigator.userAgent)
}

/**
 * 获取当前设备描述（调试用）
 */
export function getDeviceInfo(): { type: 'mobile' | 'desktop'; ua: string; width: number } {
  return {
    type: isMobile() ? 'mobile' : 'desktop',
    ua: navigator.userAgent,
    width: window.innerWidth,
  }
}
