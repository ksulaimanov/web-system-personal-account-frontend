import { defineStore } from "pinia"

export const useSessionStore = defineStore("session", {
  state: () => ({
    isAuthenticated: false
  }),

  actions: {
    setAuthenticated(v: boolean) {
      this.isAuthenticated = v
    },

    logout() {
      this.isAuthenticated = false
    }
  }
})