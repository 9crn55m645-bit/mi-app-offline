import { forwardRef, useEffect, useImperativeHandle, useRef } from "react"
import tokyoTableTexture from "../img/img_tableTokyo-hd.b0ae20bb.png"
import cueTexture from "../img/Table_Standard_Cue.b48aa6f3.png"
import ballAtlas from "../img/img_ingame-hd.fb59b0f1.png"

const TABLE = { width: 1000, height: 560, rail: 34, radius: 12 }
const BALL_RADIUS = 13
const BALL_SPRITES = {
  1: [338, 544], 2: [306, 575], 3: [369, 544], 4: [338, 575],
  5: [401, 544], 6: [369, 575], 7: [401, 575], 8: [456, 554],
  9: [580, 554], 10: [518, 554], 11: [487, 554], 12: [548, 518],
  13: [580, 518], 14: [549, 554], 15: [584, 481],
}
const POCKETS = [
  [TABLE.rail, TABLE.rail], [TABLE.width / 2, TABLE.rail], [TABLE.width - TABLE.rail, TABLE.rail],
  [TABLE.rail, TABLE.height - TABLE.rail], [TABLE.width / 2, TABLE.height - TABLE.rail], [TABLE.width - TABLE.rail, TABLE.height - TABLE.rail],
]

function makeRack() {
  const balls = [{ id: 0, number: 0, x: 250, y: TABLE.height / 2, vx: 0, vy: 0, pocketed: false }]
  const numbers = [1, 9, 2, 10, 8, 3, 11, 4, 12, 5, 13, 6, 14, 7, 15]
  let index = 0
  const startX = 690
  const startY = TABLE.height / 2
  const spacing = BALL_RADIUS * 2 + 1
  for (let column = 0; column < 5; column += 1) {
    for (let row = 0; row <= column; row += 1) {
      balls.push({ id: numbers[index], number: numbers[index], x: startX + column * spacing * 0.88, y: startY + (row - column / 2) * spacing, vx: 0, vy: 0, pocketed: false })
      index += 1
    }
  }
  return balls
}

function ballColor(number) {
  if (number === 0) return "#f4f0e4"
  const colors = ["", "#edbf42", "#2878c7", "#c64142", "#7046a3", "#e98636", "#38854b", "#8c3c31", "#202125"]
  return colors[(number - 1) % 8 + 1]
}

function drawTable(ctx, balls, aim, moving, tableTexture, cueSprite, ballAtlasImage) {
  const { width, height, rail } = TABLE
  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = "#503620"
  ctx.beginPath()
  ctx.roundRect(0, 0, width, height, 26)
  ctx.fill()
  ctx.fillStyle = "#d0a368"
  ctx.beginPath()
  ctx.roundRect(rail * 0.45, rail * 0.45, width - rail * 0.9, height - rail * 0.9, 18)
  ctx.fill()
  ctx.fillStyle = "#16744f"
  ctx.beginPath()
  ctx.roundRect(rail, rail, width - rail * 2, height - rail * 2, 10)
  ctx.fill()
  if (tableTexture?.complete && tableTexture.naturalWidth) {
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(rail, rail, width - rail * 2, height - rail * 2, 10)
    ctx.clip()
    ctx.drawImage(tableTexture, 278, 0, 242, 480, rail, rail, width - rail * 2, height - rail * 2)
    ctx.restore()
  }
  ctx.strokeStyle = "rgba(239, 224, 188, .3)"
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(width * 0.27, rail)
  ctx.lineTo(width * 0.27, height - rail)
  ctx.stroke()
  for (const [x, y] of POCKETS) {
    ctx.fillStyle = "#101715"
    ctx.beginPath()
    ctx.arc(x, y, 23, 0, Math.PI * 2)
    ctx.fill()
  }
  const cue = balls.find((ball) => ball.id === 0 && !ball.pocketed)
  if (cue && aim && !moving) {
    ctx.save()
    ctx.setLineDash([8, 7])
    ctx.strokeStyle = "rgba(248, 242, 221, .7)"
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(cue.x, cue.y)
    ctx.lineTo(cue.x + Math.cos(aim) * 190, cue.y + Math.sin(aim) * 190)
    ctx.stroke()
    ctx.restore()
    if (cueSprite?.complete && cueSprite.naturalWidth) {
      ctx.save()
      ctx.translate(cue.x - Math.cos(aim) * 18, cue.y - Math.sin(aim) * 18)
      ctx.rotate(aim + Math.PI)
      ctx.drawImage(cueSprite, 0, -8, 180, 16)
      ctx.restore()
    } else {
      ctx.strokeStyle = "#c99a5c"
      ctx.lineWidth = 7
      ctx.beginPath()
      ctx.moveTo(cue.x - Math.cos(aim) * 18, cue.y - Math.sin(aim) * 18)
      ctx.lineTo(cue.x - Math.cos(aim) * 120, cue.y - Math.sin(aim) * 120)
      ctx.stroke()
    }
  }
  for (const ball of balls) {
    if (ball.pocketed) continue
    ctx.save()
    ctx.shadowColor = "rgba(0, 0, 0, .38)"
    ctx.shadowBlur = 7
    ctx.shadowOffsetY = 3
    ctx.fillStyle = ball.number === 8 ? "#202125" : ballColor(ball.number)
    ctx.beginPath()
    ctx.arc(ball.x, ball.y, BALL_RADIUS, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
    if (ballAtlasImage?.complete && ballAtlasImage.naturalWidth) {
      if (ball.number === 0) {
        ctx.drawImage(ballAtlasImage, 28, 28, 398, 398, ball.x - BALL_RADIUS, ball.y - BALL_RADIUS, BALL_RADIUS * 2, BALL_RADIUS * 2)
      } else {
        const [spriteX, spriteY] = BALL_SPRITES[ball.number]
        ctx.drawImage(ballAtlasImage, spriteX, spriteY, 30, 30, ball.x - BALL_RADIUS, ball.y - BALL_RADIUS, BALL_RADIUS * 2, BALL_RADIUS * 2)
      }
    } else if (ball.number > 0) {
      ctx.fillStyle = ball.number === 8 ? "#eee9db" : "#f8f5ec"
      ctx.beginPath()
      ctx.arc(ball.x, ball.y, 7.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = "#191d1a"
      ctx.font = "bold 8px Arial"
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(String(ball.number), ball.x, ball.y + 0.5)
    } else {
      ctx.fillStyle = "rgba(255,255,255,.58)"
      ctx.beginPath()
      ctx.arc(ball.x - 4, ball.y - 5, 3, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

function stepPhysics(balls) {
  const left = TABLE.rail + BALL_RADIUS
  const right = TABLE.width - TABLE.rail - BALL_RADIUS
  const top = TABLE.rail + BALL_RADIUS
  const bottom = TABLE.height - TABLE.rail - BALL_RADIUS
  let anyMoving = false
  for (const ball of balls) {
    if (ball.pocketed) continue
    ball.x += ball.vx
    ball.y += ball.vy
    if (ball.x < left || ball.x > right) {
      ball.x = Math.max(left, Math.min(right, ball.x))
      ball.vx *= -0.82
    }
    if (ball.y < top || ball.y > bottom) {
      ball.y = Math.max(top, Math.min(bottom, ball.y))
      ball.vy *= -0.82
    }
    if (POCKETS.some(([x, y]) => Math.hypot(ball.x - x, ball.y - y) < 20)) {
      ball.pocketed = true
      ball.vx = 0
      ball.vy = 0
      continue
    }
  }
  for (let first = 0; first < balls.length; first += 1) {
    const a = balls[first]
    if (a.pocketed) continue
    for (let second = first + 1; second < balls.length; second += 1) {
      const b = balls[second]
      if (b.pocketed) continue
      const dx = b.x - a.x
      const dy = b.y - a.y
      const distance = Math.hypot(dx, dy)
      if (distance >= BALL_RADIUS * 2 || distance === 0) continue
      const nx = dx / distance
      const ny = dy / distance
      const overlap = (BALL_RADIUS * 2 - distance) / 2
      a.x -= nx * overlap
      a.y -= ny * overlap
      b.x += nx * overlap
      b.y += ny * overlap
      const relativeVelocity = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
      if (relativeVelocity > 0) {
        a.vx -= relativeVelocity * nx
        a.vy -= relativeVelocity * ny
        b.vx += relativeVelocity * nx
        b.vy += relativeVelocity * ny
      }
    }
  }
  for (const ball of balls) {
    if (ball.pocketed) continue
    ball.vx *= 0.985
    ball.vy *= 0.985
    if (Math.abs(ball.vx) < 0.035) ball.vx = 0
    if (Math.abs(ball.vy) < 0.035) ball.vy = 0
    if (ball.vx || ball.vy) anyMoving = true
  }
  return anyMoving
}

const PoolTable = forwardRef(function PoolTable({ power, resetId, onShot, onRest }, ref) {
  const canvasRef = useRef(null)
  const texturesRef = useRef({})
  const ballsRef = useRef(makeRack())
  const aimRef = useRef(0)
  const movingRef = useRef(false)
  const powerRef = useRef(power)
  const callbacksRef = useRef({ onShot, onRest })
  powerRef.current = power
  callbacksRef.current = { onShot, onRest }

  useEffect(() => {
    ballsRef.current = makeRack()
    movingRef.current = false
    callbacksRef.current.onRest(0)
  }, [resetId])

  useEffect(() => {
    const table = new Image()
    const cue = new Image()
    const balls = new Image()
    table.src = tokyoTableTexture
    cue.src = cueTexture
    balls.src = ballAtlas
    texturesRef.current = { table, cue, balls }
    return () => {
      texturesRef.current = {}
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    let frame
    const render = () => {
      const moving = movingRef.current
      if (moving) {
        const stillMoving = stepPhysics(ballsRef.current)
        if (!stillMoving) {
          movingRef.current = false
          const sunk = ballsRef.current.filter((ball) => ball.pocketed && ball.number > 0).length
          callbacksRef.current.onRest(sunk)
        }
      }
      const { table, cue, balls } = texturesRef.current
      drawTable(ctx, ballsRef.current, aimRef.current, movingRef.current, table, cue, balls)
      frame = window.requestAnimationFrame(render)
    }
    render()
    return () => window.cancelAnimationFrame(frame)
  }, [])

  function updateAim(event) {
    const canvas = canvasRef.current
    const bounds = canvas.getBoundingClientRect()
    const x = (event.clientX - bounds.left) * (TABLE.width / bounds.width)
    const y = (event.clientY - bounds.top) * (TABLE.height / bounds.height)
    const cue = ballsRef.current.find((ball) => ball.id === 0 && !ball.pocketed)
    if (cue) aimRef.current = Math.atan2(y - cue.y, x - cue.x)
  }

  function shoot() {
    if (movingRef.current) return false
    let cue = ballsRef.current.find((ball) => ball.id === 0)
    if (cue.pocketed) {
      cue.x = 250
      cue.y = TABLE.height / 2
      cue.pocketed = false
    }
    const force = 5 + Number(powerRef.current) * 0.18
    cue.vx = Math.cos(aimRef.current) * force
    cue.vy = Math.sin(aimRef.current) * force
    movingRef.current = true
    callbacksRef.current.onShot()
    return true
  }

  useImperativeHandle(ref, () => ({ shoot }), [])

  return (
    <div className="table-frame">
      <canvas
        ref={canvasRef}
        className="pool-canvas"
        width={TABLE.width}
        height={TABLE.height}
        role="img"
        aria-label="Pool table. Move the pointer to aim and use the Shoot button."
        onPointerMove={updateAim}
        onPointerDown={updateAim}
        onDoubleClick={shoot}
      />
      <p className="table-hint">Move the pointer to aim · double-click to shoot</p>
    </div>
  )
})

export default PoolTable
