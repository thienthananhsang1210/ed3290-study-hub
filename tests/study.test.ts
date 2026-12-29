import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bankQuestions, flashcards, questionsById } from '../src/data/bank'
import { concepts, conceptById } from '../src/data/concepts'
import { archiveExams, exams, practiceExams } from '../src/data/exams'
import { lessons } from '../src/data/lessons'
import { sources } from '../src/data/sources'
import { DAY, finishExam, initialProgress, logPractice, parseProgress, remaining, schedule } from '../src/utils/progress'
import type { Draft } from '../src/utils/progress'

const started = 1760000000000
function sampleDraft(): Draft {
  return { id:'attempt-1',examId:'de-cu-3',started,deadline:started+75*60000,answers:['','Bài đã lưu',''],current:1 }
}

test('đủ số lượng, không trùng ID hoặc câu hỏi, mọi đáp án có lời giải', () => {
  assert.equal(concepts.length,50)
  assert.equal(flashcards.length,100)
  assert.equal(new Set(flashcards.map((c) => c.front)).size,100)
  for (const [kind,count] of [['mc',100],['tf',50],['case',30],['essay',30]] as const)
    assert.equal(bankQuestions.filter((q) => q.kind === kind).length,count)
  assert.equal(new Set(bankQuestions.map((q) => q.id)).size,210)
  assert.equal(new Set(bankQuestions.map((q) => q.prompt)).size,210)
  for (const q of bankQuestions) {
    if ('choices' in q) {
      assert(q.choices[q.answer]?.text)
      assert.equal(new Set(q.choices.map((a) => a.text)).size,q.choices.length)
      assert(q.choices.every((a) => a.reason.length > 12))
    } else {
      assert.equal(q.model.length,3)
      assert(q.rubric.every((v) => v.weight > 0))
    }
  }
})

test('nguồn đầy đủ, bài học nối được với khái niệm và bài tự luận', () => {
  for (const item of [...lessons,...bankQuestions,...flashcards,...exams,...exams.flatMap((e) => e.questions.map((q) => q.question))]) {
    assert(item.refs.length)
    for (const r of item.refs) {
      assert(sources[r.source])
      assert(r.locator.trim())
    }
  }
  for (const l of lessons) {
    assert(l.conceptIds.every((key) => conceptById[key].chapter === l.chapter))
    const q = questionsById[l.writtenId]
    assert(q?.kind === 'essay')
    assert.equal(q.chapter,l.chapter)
  }
})

test('giữ trang, thời lượng, điểm câu của ba đề cũ và cấu hình năm đề luyện', () => {
  assert.deepEqual(archiveExams.map((e) => [e.minutes,e.questions.map((q) => q.points)]), [[90,[3,3,4]],[75,[3,4,3]],[90,[3,4,3]]])
  assert.equal(practiceExams.length,5)
  assert.equal(new Set(practiceExams.flatMap((e) => e.questions.map((q) => q.question.id))).size,15)
  for (const exam of exams) {
    assert.equal(exam.questions.length,3)
    assert.equal(exam.questions.reduce((sum,q) => sum+q.points,0),10)
    if (exam.kind === 'practice') assert.equal(exam.minutes,90)
  }
})

test('ôn ngắt quãng tăng khoảng cách khi nhớ và rút ngắn sau khi quên', () => {
  const remembered = schedule(undefined,'known',started)
  assert.equal(remembered.due-started,3*DAY)
  assert.equal(schedule(remembered,'known',started).due-started,6*DAY)
  assert.equal(schedule(remembered,'near',started).due-started,DAY)
  const missed = schedule(remembered,'again',started)
  assert.equal(missed.due-started,600000)
  assert.equal(missed.streak,0)
})

test('giữ đáp án sai gần nhất kể cả khi luyện lại đúng', () => {
  const q = questionsById['mc-tech-know']
  if (!('choices' in q)) assert.fail('Câu kỹ thuật phải là trắc nghiệm')
  const wrong = (q.answer+1)%q.choices.length
  const fixed = logPractice(logPractice(initialProgress(),q,wrong,started),q,q.answer,started+1000)
  assert.deepEqual(fixed.practices[q.id],{ attempts:2,wrong:1,latest:q.answer,correct:true,at:started+1000,lastWrong:wrong })
  assert.deepEqual(parseProgress(JSON.stringify(fixed)),fixed)
})

test('thi dùng mốc thời gian tuyệt đối, giữ bài nháp và chỉ nộp một lần', () => {
  const draft = sampleDraft()
  const before = { ...initialProgress(), draft }
  assert.equal(remaining(draft,started+1000),4499)
  assert.equal(remaining(draft,draft.deadline+20000),0)
  const late = finishExam(before,draft.id,draft.deadline+20000)
  assert.equal(late.draft,null)
  assert.equal(late.history[0].reason,'timeout')
  assert.equal(late.history[0].submitted,draft.deadline)
  assert.equal(late.history[0].answers[1],'Bài đã lưu')
  assert.equal(finishExam(late,draft.id,draft.deadline+40000),late)
  assert.equal(finishExam(before,draft.id,started+5000).history[0].reason,'manual')
  assert.deepEqual(parseProgress(JSON.stringify(late)),late)
})

test('nhập tiến độ kiểm tra phiên bản và dữ liệu lỗi trước khi áp dụng', () => {
  assert.deepEqual(parseProgress(JSON.stringify({ ...initialProgress(),draft:sampleDraft() })).draft,sampleDraft())
  assert.throws(() => parseProgress('{}'))
  assert.throws(() => parseProgress(JSON.stringify({ ...initialProgress(),completed:['bai-khong-ton-tai'] })))
  assert.throws(() => parseProgress(JSON.stringify({ ...initialProgress(),draft:{ ...sampleDraft(),deadline:2 } })))
})
