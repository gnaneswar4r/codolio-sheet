const sampleData = {
  title: 'Striver SDE Sheet',
  topics: [
    {
      id: crypto.randomUUID(),
      name: 'Arrays',
      questions: [
        { id: crypto.randomUUID(), text: 'Set Matrix Zeroes', difficulty: 'Medium' },
        { id: crypto.randomUUID(), text: "Pascal's Triangle", difficulty: 'Easy' },
      ],
      subTopics: [
        {
          id: crypto.randomUUID(),
          name: 'Two Pointers',
          questions: [
            { id: crypto.randomUUID(), text: 'Sort Colors', difficulty: 'Medium' },
          ],
        },
      ],
    },
  ],
}

const state = structuredClone(sampleData)
const root = document.getElementById('topics-root')
const titleEl = document.getElementById('sheet-title')
const errorEl = document.getElementById('error')
const dragState = { type: null, topicId: null, subTopicId: null, itemId: null }

const byId = (id) => document.getElementById(id)
const showError = (msg = '') => {
  errorEl.textContent = msg
  errorEl.classList.toggle('hidden', !msg)
}

const reorder = (arr, sourceId, targetId) => {
  if (sourceId === targetId) return
  const from = arr.findIndex((x) => x.id === sourceId)
  const to = arr.findIndex((x) => x.id === targetId)
  if (from < 0 || to < 0) return
  const [item] = arr.splice(from, 1)
  arr.splice(to, 0, item)
}

function renderQuestion(question, topic, subTopic) {
  const tpl = byId('question-template').content.firstElementChild.cloneNode(true)
  const textEl = tpl.querySelector('.q-text')
  const diffEl = tpl.querySelector('.q-difficulty')
  textEl.value = question.text
  diffEl.value = question.difficulty

  tpl.addEventListener('dragstart', () => {
    dragState.type = subTopic ? 'subQuestion' : 'topicQuestion'
    dragState.topicId = topic.id
    dragState.subTopicId = subTopic?.id || null
    dragState.itemId = question.id
  })

  tpl.addEventListener('dragover', (e) => e.preventDefault())
  tpl.addEventListener('drop', (e) => {
    e.preventDefault()
    if (dragState.type === 'topicQuestion' && !subTopic && dragState.topicId === topic.id) {
      reorder(topic.questions, dragState.itemId, question.id)
    }
    if (dragState.type === 'subQuestion' && subTopic && dragState.subTopicId === subTopic.id) {
      reorder(subTopic.questions, dragState.itemId, question.id)
    }
    render()
  })

  tpl.querySelector('.save-question').onclick = () => {
    question.text = textEl.value.trim() || question.text
    question.difficulty = diffEl.value
    render()
  }

  tpl.querySelector('.delete-question').onclick = () => {
    const bag = subTopic ? subTopic.questions : topic.questions
    const idx = bag.findIndex((q) => q.id === question.id)
    if (idx >= 0) bag.splice(idx, 1)
    render()
  }

  return tpl
}

function renderSubTopic(topic, subTopic) {
  const wrap = document.createElement('article')
  wrap.className = 'card subtopic draggable'
  wrap.draggable = true
  wrap.addEventListener('dragstart', () => {
    dragState.type = 'subTopic'
    dragState.topicId = topic.id
    dragState.itemId = subTopic.id
  })

  wrap.innerHTML = `
    <div class="sub-head">
      <span class="drag">⋮⋮</span>
      <input class="sub-name" value="${subTopic.name}" />
      <button class="btn small save-sub">Save</button>
      <button class="btn small danger del-sub">Delete</button>
    </div>
    <h4>Questions</h4>
    <div class="questions"></div>
    <div class="inline">
      <input class="new-sub-question" placeholder="Add question under sub-topic" />
      <select class="new-sub-diff"><option>Easy</option><option>Medium</option><option>Hard</option></select>
      <button class="btn small add-sub-question">Add Question</button>
    </div>
  `

  wrap.querySelector('.save-sub').onclick = () => {
    subTopic.name = wrap.querySelector('.sub-name').value.trim() || subTopic.name
    render()
  }
  wrap.querySelector('.del-sub').onclick = () => {
    topic.subTopics = topic.subTopics.filter((s) => s.id !== subTopic.id)
    render()
  }

  wrap.addEventListener('dragover', (e) => e.preventDefault())
  wrap.addEventListener('drop', (e) => {
    e.preventDefault()
    if (dragState.type === 'subTopic' && dragState.topicId === topic.id) {
      reorder(topic.subTopics, dragState.itemId, subTopic.id)
      render()
    }
  })

  const qRoot = wrap.querySelector('.questions')
  subTopic.questions.forEach((q) => qRoot.appendChild(renderQuestion(q, topic, subTopic)))

  wrap.querySelector('.add-sub-question').onclick = () => {
    const text = wrap.querySelector('.new-sub-question').value.trim()
    if (!text) return
    const difficulty = wrap.querySelector('.new-sub-diff').value
    subTopic.questions.push({ id: crypto.randomUUID(), text, difficulty })
    render()
  }

  return wrap
}

function renderTopic(topic) {
  const section = document.createElement('section')
  section.className = 'card draggable'
  section.draggable = true
  section.addEventListener('dragstart', () => {
    dragState.type = 'topic'
    dragState.itemId = topic.id
  })

  section.innerHTML = `
    <div class="topic-head">
      <span class="drag">⋮⋮</span>
      <input class="topic-name" value="${topic.name}" />
      <button class="btn small save-topic">Save</button>
      <button class="btn small danger delete-topic">Delete</button>
    </div>

    <h3>Questions</h3>
    <div class="questions"></div>
    <div class="inline">
      <input class="new-topic-question" placeholder="Add question under topic" />
      <select class="new-topic-diff"><option>Easy</option><option>Medium</option><option>Hard</option></select>
      <button class="btn small add-topic-question">Add Question</button>
    </div>

    <h3>Sub-topics</h3>
    <div class="subtopics"></div>
    <div class="inline">
      <input class="new-subtopic-name" placeholder="Add sub-topic" />
      <button class="btn small add-subtopic">Add Sub-topic</button>
    </div>
  `

  section.querySelector('.save-topic').onclick = () => {
    topic.name = section.querySelector('.topic-name').value.trim() || topic.name
    render()
  }
  section.querySelector('.delete-topic').onclick = () => {
    state.topics = state.topics.filter((t) => t.id !== topic.id)
    render()
  }

  section.addEventListener('dragover', (e) => e.preventDefault())
  section.addEventListener('drop', (e) => {
    e.preventDefault()
    if (dragState.type === 'topic') {
      reorder(state.topics, dragState.itemId, topic.id)
      render()
    }
  })

  const qRoot = section.querySelector('.questions')
  topic.questions.forEach((q) => qRoot.appendChild(renderQuestion(q, topic)))
  section.querySelector('.add-topic-question').onclick = () => {
    const text = section.querySelector('.new-topic-question').value.trim()
    if (!text) return
    const difficulty = section.querySelector('.new-topic-diff').value
    topic.questions.push({ id: crypto.randomUUID(), text, difficulty })
    render()
  }

  const subRoot = section.querySelector('.subtopics')
  topic.subTopics.forEach((sub) => subRoot.appendChild(renderSubTopic(topic, sub)))
  section.querySelector('.add-subtopic').onclick = () => {
    const name = section.querySelector('.new-subtopic-name').value.trim()
    if (!name) return
    topic.subTopics.push({ id: crypto.randomUUID(), name, questions: [] })
    render()
  }

  return section
}

function render() {
  titleEl.textContent = state.title
  root.replaceChildren(...state.topics.map(renderTopic))
}

async function syncFromApi() {
  showError('')
  const button = byId('sync-btn')
  button.disabled = true
  button.textContent = 'Syncing…'
  try {
    const response = await fetch('https://node.codolio.com/api/question-tracker/v1/sheet/public/get-sheet-by-slug/striver-sde-sheet')
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const payload = await response.json()
    const topics = payload?.data?.sheetData?.topics
    if (!Array.isArray(topics)) throw new Error('Unexpected payload')

    state.title = payload?.data?.name || state.title
    state.topics = topics.map((t) => ({
      id: crypto.randomUUID(),
      name: t.topicName || 'Untitled topic',
      questions: (t.questionList || []).map((q) => ({
        id: crypto.randomUUID(),
        text: q.questionName || 'Untitled question',
        difficulty: q.difficulty || 'Easy',
      })),
      subTopics: (t.subTopics || []).map((s) => ({
        id: crypto.randomUUID(),
        name: s.subTopicName || 'Untitled sub-topic',
        questions: (s.questionList || []).map((q) => ({
          id: crypto.randomUUID(),
          text: q.questionName || 'Untitled question',
          difficulty: q.difficulty || 'Easy',
        })),
      })),
    }))
  } catch (error) {
    showError(`Failed to sync API data (${error.message}). Using local sample data.`)
  } finally {
    button.disabled = false
    button.textContent = 'Sync from API'
    render()
  }
}

byId('add-topic-btn').onclick = () => {
  const input = byId('new-topic-input')
  const name = input.value.trim()
  if (!name) return
  state.topics.push({ id: crypto.randomUUID(), name, questions: [], subTopics: [] })
  input.value = ''
  render()
}

byId('sync-btn').onclick = syncFromApi
render()
