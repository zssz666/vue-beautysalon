import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface UserInfo {
  id: number
  name: string
  phone: string
  role: 'customer' | 'beautician' | 'admin'
  avatar: string
}

interface UserState {
  token: string
  userInfo: UserInfo
  isLoggedIn: boolean
}

const STORAGE_KEY_TOKEN = 'beauty_token'
const STORAGE_KEY_USER_INFO = 'beauty_user_info'

export const useUserStore = defineStore('user', () => {
  const token = ref<string>('')
  const userInfo = ref<UserInfo>({
    id: 0,
    name: '',
    phone: '',
    role: 'customer',
    avatar: '',
  })

  const isLoggedIn = computed(() => !!token.value && !!userInfo.value.id)

  const checkRole = () => {
    return userInfo.value.role
  }

  const login = async (phone: string, code: string): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const role = phone.endsWith('6') ? 'beautician' : 'customer'
        const mockToken = `mock_token_${phone}_${Date.now()}`
        const mockUserInfo: UserInfo = {
          id: 1,
          name: role === 'beautician' ? '李美容师' : '张顾客',
          phone,
          role: role as 'customer' | 'beautician',
          avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&circle=true',
        }

        token.value = mockToken
        userInfo.value = mockUserInfo

        localStorage.setItem(STORAGE_KEY_TOKEN, mockToken)
        localStorage.setItem(STORAGE_KEY_USER_INFO, JSON.stringify(mockUserInfo))

        console.log('登录成功:', { token: mockToken, userInfo: mockUserInfo })
        resolve()
      }, 1000)
    })
  }

  const logout = () => {
    token.value = ''
    userInfo.value = {
      id: 0,
      name: '',
      phone: '',
      role: 'customer',
      avatar: '',
    }
    localStorage.removeItem(STORAGE_KEY_TOKEN)
    localStorage.removeItem(STORAGE_KEY_USER_INFO)
  }

  const initFromStorage = () => {
    const storedToken = localStorage.getItem(STORAGE_KEY_TOKEN)
    const storedUserInfo = localStorage.getItem(STORAGE_KEY_USER_INFO)

    if (storedToken && storedUserInfo) {
      try {
        token.value = storedToken
        userInfo.value = JSON.parse(storedUserInfo)
        console.log('从 localStorage 恢复登录状态:', userInfo.value)
      } catch (e) {
        console.error('解析用户信息失败:', e)
        logout()
      }
    }
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    checkRole,
    login,
    logout,
    initFromStorage,
  }
})
