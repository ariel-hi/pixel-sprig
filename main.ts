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
