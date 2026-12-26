# Stamp Garden

I’m Ariel from CopySprig. I made a 7 × 7 sprout into a brush. Move with the arrows, press A, then move away to see where you planted it. B clears the garden.

Can you draw a ring of six sprouts? For a second challenge, change the shape in the first seven rows and try it again.

```typescript
let ink = img`
. . . . . a a
. . . . a a a
a a . . a a .
a a a a . . .
. a a a . . .
. . . a . . .
. . a a a . .
`
let paper = image.create(160, 120)
scene.setBackgroundImage(paper)
let guide = ink.clone()
guide.replace(10, 1)
let brush = sprites.create(guide, SpriteKind.Player)
controller.moveSprite(brush, 60, 60)
brush.setStayInScreen(true)
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    paper.drawTransparentImage(ink, brush.left, brush.top)
})
controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    paper.fill(0)
})
```
