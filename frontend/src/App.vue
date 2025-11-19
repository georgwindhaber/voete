<script setup lang="ts">
import { ref } from 'vue'

type Message = {
  data: string
  username: string
  id: string
}

const messageData = ref<Message>({
  data: '',
  username: '',
  id: '',
})

const socket = new WebSocket('ws://localhost:3000/voting')

socket.onopen = () => {
  console.log('opened')
}
const messages = ref<Array<Message>>([])

socket.onmessage = (event) => {
  messages.value = JSON.parse(event.value)
}

const handleSend = () => {
  console.log('send')
  messageData.value.id = Math.random().toString()
  socket.send(JSON.stringify(messageData.value))
}
</script>

<template>
  <main>
    {{ messages }}
    <form @submit.prevent="handleSend">
      Username:
      <input type="text" v-model="messageData.username" />
      <input type="text" v-model="messageData.data" />

      <button type="submit">Send</button>
    </form>
  </main>
</template>

<style scoped></style>
