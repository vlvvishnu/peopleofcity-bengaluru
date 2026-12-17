'use client'

import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import type { MutableRefObject } from 'react'
import { Avatar, type AvatarState } from '@/game/characters/Avatar'
import { Box, Cyl } from '@/game/world/kit'
import './museum.css'

type Vec3 = [number, number, number]
type PersonSpec = { id: string; name: string; role: string; character: string; color: string; start: Vec3; end: Vec3 }

const PEOPLE: PersonSpec[] = [
  // Visiting family: Venkatesan, Latha (orange saree), and Vishnu.
  { id: 'venkatesan', name: 'VENKATESAN', role: 'Visiting · grey shirt and white veshti', character: 'investor:m', color: '#858B91', start: [-2.4, 0, 1.8], end: [-2.2, 0, 0.2] },
  { id: 'visiting-latha', name: 'LATHA', role: 'Visiting · orange saree', character: 'creative:f', color: '#E56A32', start: [-1.2, 0, 1.8], end: [-1.1, 0, 0.2] },
  { id: 'vishnu', name: 'VISHNU', role: 'Arriving with Venkatesan and Latha', character: 'developer:m', color: '#238A76', start: [0, 0, 1.8], end: [0, 0, 0.2] },
  // Hosts at C301: Hari, Latha (brown outfit), and Sabarish. Lakshmi joins them.
  { id: 'hari', name: 'HARI', role: 'Welcoming the family · navy shirt', character: 'pm:m', color: '#355C7D', start: [-2.5, 0, -1.6], end: [-2.1, 0, -0.2] },
  { id: 'host-latha', name: 'LATHA', role: 'Host · brown outfit', character: 'designer:f', color: '#795B46', start: [-1.2, 0, -1.6], end: [-1.0, 0, -0.2] },
  { id: 'sabarish', name: 'SABARISH', role: 'Host · checked shirt', character: 'maker:m', color: '#D6A43B', start: [0.1, 0, -1.6], end: [0.1, 0, -0.2] },
  { id: 'lakshmi', name: 'LAKSHMI', role: 'The person everyone has come to meet', character: 'founder:f', color: '#8A5B9C', start: [1.6, 0, -1.6], end: [1.5, 0, -0.2] },
]

const SCENES = [
  { title: 'The journey begins', place: 'NERUL EAST · NAVI MUMBAI', copy: 'Venkatesan, Latha and Vishnu are on their way to meet Hari, Latha, Sabarish and Lakshmi.', camera: [11, 7, 15] as Vec3, target: [0, 2, 0] as Vec3 },
  { title: 'Safal Park', place: 'THE ARRIVAL', copy: 'We turn into the L-shaped entrance. The parking area opens on the right.', camera: [10, 6, 11] as Vec3, target: [0, 1.5, 0] as Vec3 },
  { title: 'Inside the building', place: 'GROUND FLOOR · LOBBY', copy: 'Through the entrance, into the lobby. The lift is just ahead.', camera: [7, 4.5, 8] as Vec3, target: [0, 1.5, 0] as Vec3 },
  { title: 'A moment before', place: 'WAITING FOR THE LIFT', copy: 'Venkatesan, Latha and Vishnu head up together to meet the family at C301.', camera: [5, 3.4, 7] as Vec3, target: [0, 1.3, 0] as Vec3 },
  { title: 'Going up', place: 'GROUND → THIRD FLOOR', copy: 'The doors close. The floor indicator moves: G · 1 · 2 · 3.', camera: [0, 2.4, 5.8] as Vec3, target: [0, 1.4, 0] as Vec3 },
  { title: 'The third floor', place: 'THIRD-FLOOR CORRIDOR', copy: 'The lift opens on the third floor. The family walks out and turns right, past the first gate, towards C301.', camera: [7, 3.2, 8] as Vec3, target: [0, 1.3, 0] as Vec3 },
  { title: 'The meeting', place: 'APARTMENT C301', copy: 'Venkatesan, Latha and Vishnu are welcomed by Hari, Latha and Sabarish. Then they meet Lakshmi. A moment to keep.', camera: [8, 4.8, 9] as Vec3, target: [0, 1.4, 0] as Vec3 },
]

function FamilyCharacter({ person, scene, index }: { person: PersonSpec; scene: number; index: number }) {
  const state = useRef<AvatarState>({ mode: 'idle', speed: 0, waveUntil: 0 })
  const root = useRef<THREE.Group>(null!)
  const from = useMemo(() => new THREE.Vector3(...person.start), [person])
  const to = useMemo(() => new THREE.Vector3(...person.end), [person])
  useEffect(() => {
    state.current.waveUntil = scene === 6 ? performance.now() + 1800 + index * 220 : 0
  }, [scene, index])
  useFrame((_, dt) => {
    const walkScene = scene === 1 || scene === 2 || scene === 5
    const t = scene === 1 ? 0.35 : scene === 2 ? 0.7 : scene === 5 ? 1 : scene === 6 ? 1 : 0
    const goal = from.clone().lerp(to, walkScene ? t : scene === 6 ? 0.72 : 0)
    if (root.current) {
      root.current.position.x = THREE.MathUtils.damp(root.current.position.x, goal.x + (scene === 6 ? (index - 3.5) * 0.16 : 0), 2.4, dt)
      root.current.position.z = THREE.MathUtils.damp(root.current.position.z, goal.z + (scene === 6 ? (index < 3 ? 0.45 : -0.45) : 0), 2.4, dt)
      root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, scene === 6 ? Math.PI * 0.12 : Math.PI, 3, dt)
    }
    const moving = walkScene && t > 0 && t < 1
    state.current.mode = moving ? 'walk' : 'idle'
    state.current.speed = moving ? 1.25 : 0
  })
  return (
    <group ref={root} position={person.start}>
      <Avatar id={person.character} state={state as MutableRefObject<AvatarState>} />
      <Html position={[0, 2.08, 0]} center distanceFactor={11} occlude={false}>
        <div className="museum-nameplate"><b>{person.name}</b><span>{person.role}</span></div>
      </Html>
    </group>
  )
}

function Car({ position = [0, 0, 0] as Vec3 }: { position?: Vec3 }) {
  return <group position={position}>
    <Box s={[3.2, 0.7, 1.65]} p={[0, 0.62, 0]} c="#315B76" radius={0.22} />
    <Box s={[1.8, 0.72, 1.42]} p={[0, 1.27, -0.02]} c="#8BB8C8" radius={0.22} />
    <Box s={[0.08, 0.4, 1.35]} p={[-0.92, 1.25, 0]} c="#315B76" />
    <Box s={[0.08, 0.4, 1.35]} p={[0.92, 1.25, 0]} c="#315B76" />
    {[-1, 1].map(x => [-0.55, 0.55].map(z => <Cyl key={x + ':' + z} rt={0.36} rb={0.36} h={0.18} p={[x * 1.05, 0.38, z]} r={[0, 0, Math.PI / 2]} c="#20252D" seg={20} />))}
    <Box s={[0.22, 0.18, 0.12]} p={[-1.63, 0.75, -0.55]} c="#F8E5A8" />
    <Box s={[0.22, 0.18, 0.12]} p={[-1.63, 0.75, 0.55]} c="#F8E5A8" />
  </group>
}

function LiftDoors({ scene }: { scene: number }) {
  const left = useRef<THREE.Group>(null!)
  const right = useRef<THREE.Group>(null!)
  useFrame((_, dt) => {
    const open = scene === 3 || scene === 5 || scene === 6 ? 0.9 : scene === 4 ? 0 : 0.82
    if (left.current) left.current.position.x = THREE.MathUtils.damp(left.current.position.x, -open, 4, dt)
    if (right.current) right.current.position.x = THREE.MathUtils.damp(right.current.position.x, open, 4, dt)
  })
  return <group>
    <Box s={[3.3, 3.2, 0.28]} p={[0, 1.6, -0.15]} c="#AEB7C0" />
    <group ref={left} position={[-0.47, 0, 0]}>
      <Box s={[1.38, 2.75, 0.1]} p={[-0.69, 1.43, 0.08]} c="#B7C1C9" metal={0.72} />
    </group>
    <group ref={right} position={[0.47, 0, 0]}>
      <Box s={[1.38, 2.75, 0.1]} p={[0.69, 1.43, 0.08]} c="#B7C1C9" metal={0.72} />
    </group>
    <Box s={[0.18, 2.9, 0.2]} p={[-1.55, 1.45, 0.1]} c="#6E7884" />
    <Box s={[0.18, 2.9, 0.2]} p={[1.55, 1.45, 0.1]} c="#6E7884" />
    <FloorIndicator scene={scene} />
  </group>
}

function FloorIndicator({ scene }: { scene: number }) {
  const label = useRef<HTMLDivElement>(null)
  const started = useRef(0)
  useEffect(() => { started.current = performance.now() }, [scene])
  useFrame(() => {
    if (!label.current) return
    const elapsed = (performance.now() - started.current) / 1000
    const floor = scene === 4 ? (elapsed < 0.8 ? 'G' : elapsed < 1.6 ? '1' : elapsed < 2.4 ? '2' : '3') : scene >= 5 ? '3' : 'G'
    label.current.textContent = scene === 4 ? '▲  ' + floor : floor
  })
  return <Html position={[0, 3.1, 0.22]} center distanceFactor={8}><div ref={label} className="museum-floor-indicator">G</div></Html>
}

function Exterior({ scene }: { scene: number }) {
  return <group>
    <Box s={[30, 0.22, 30]} p={[0, -0.12, 0]} c="#9AA38B" />
    <Box s={[18, 0.16, 8]} p={[0, 0, 9]} c="#555B60" />
    <Box s={[12, 0.12, 5]} p={[0, 0.08, 5]} c="#B6AD9A" />
    <Box s={[11, 12, 5]} p={[0, 6, -3]} c="#D7C9B1" radius={0.15} />
    <Box s={[11.5, 0.35, 5.4]} p={[0, 12.15, -3]} c="#A47A54" />
    {[ -3.6, -1.2, 1.2, 3.6 ].map((x) => [1.8, 4.8, 7.8, 10.5].map(y => <Box key={x + ':' + y} s={[1.45, 1.55, 0.12]} p={[x, y, -0.42]} c="#83A9B7" />))}
    <Box s={[4.2, 0.7, 0.18]} p={[0, 10.8, -0.36]} c="#8A6748" />
    <Html position={[0, 10.8, -0.18]} center distanceFactor={14}><div className="museum-building-sign">SAFAL PARK <small>CO-OPERATIVE HOUSING SOCIETY</small></div></Html>
    <Box s={[1.6, 2.5, 0.18]} p={[-3.7, 1.25, -0.25]} c="#574E45" />
    <Box s={[1.6, 2.5, 0.18]} p={[3.7, 1.25, -0.25]} c="#574E45" />
    <Box s={[0.16, 3, 0.2]} p={[-4.55, 1.5, -0.2]} c="#5D6A67" />
    <Box s={[0.16, 3, 0.2]} p={[4.55, 1.5, -0.2]} c="#5D6A67" />
    {Array.from({ length: 5 }, (_, i) => <group key={i} position={[-8 + i * 4, 0, -7]}><Cyl rt={0.12} rb={0.18} h={1.7} p={[0, 0.85, 0]} c="#72563D" /><Cyl rt={0.9} rb={1.05} h={1.25} p={[0, 2.1, 0]} c="#527A55" /></group>)}
    {scene === 1 && <group><Box s={[5.5, 0.08, 8]} p={[5.7, 0.06, 2.2]} c="#686B69" /><Box s={[8.5, 0.08, 3.5]} p={[2.2, 0.06, 6.8]} c="#686B69" />{[-0.9, 0.9].map(x => <Box key={x} s={[0.08, 0.03, 3.2]} p={[5.7 + x, 0.12, 2.2]} c="#E9D6A8" shadow={false} />)}<Car position={[5.7, 0, 2.1]} /></group>}{scene === 0 && <Car position={[5.7, 0, 5.2]} />}
  </group>
}

function Interior({ scene }: { scene: number }) {
  return <group>
    <Box s={[14, 0.2, 14]} p={[0, -0.1, 0]} c="#D4C9B8" />
    <Box s={[14, 0.18, 14]} p={[0, 3.15, -5.8]} c="#E5DDD0" />
    <Box s={[0.18, 3.2, 14]} p={[-6.9, 1.5, 0]} c="#E5DDD0" />
    <Box s={[0.18, 3.2, 14]} p={[6.9, 1.5, 0]} c="#E5DDD0" />
    <Box s={[14, 3.2, 0.18]} p={[0, 1.5, 6.9]} c="#E5DDD0" />
    <Box s={[1.1, 2.6, 0.15]} p={[-4.5, 1.3, -5.4]} c="#A67D59" />
    <Box s={[1.1, 2.6, 0.15]} p={[4.5, 1.3, -5.4]} c="#A67D59" />
    {scene !== 4 && <LiftDoors scene={scene} />}
    {scene >= 2 && <group position={[0, 0, 0.5]}>
      <Box s={[0.7, 0.18, 0.5]} p={[-2.4, 0.95, 1.8]} c="#705640" />
      <Box s={[0.7, 0.18, 0.5]} p={[2.4, 0.95, 1.8]} c="#705640" />
      <Cyl rt={0.32} rb={0.36} h={0.65} p={[-2.4, 0.38, 1.8]} c="#B98955" />
      <Cyl rt={0.32} rb={0.36} h={0.65} p={[2.4, 0.38, 1.8]} c="#B98955" />
    </group>}
  </group>
}

function Corridor() {
  return <group>
    <Box s={[9, 0.2, 22]} p={[0, -0.1, 0]} c="#C9BBA7" />
    <Box s={[9, 0.18, 22]} p={[0, 3.1, -0.1]} c="#E9E1D5" />
    <Box s={[0.18, 3.2, 22]} p={[-4.4, 1.5, 0]} c="#E4DACE" />
    <Box s={[0.18, 3.2, 22]} p={[4.4, 1.5, 0]} c="#E4DACE" />
    <Box s={[1.8, 2.5, 0.16]} p={[0, 1.25, -10.8]} c="#6A4B37" />
    <Box s={[1.3, 2.4, 0.16]} p={[-3, 1.2, -4.2]} c="#795A42" />
    <Box s={[1.3, 2.4, 0.16]} p={[3, 1.2, 0.8]} c="#795A42" />
    <Box s={[1.2, 0.8, 0.12]} p={[0, 2.85, -10.65]} c="#D7C7AE" />
    <Html position={[0, 2.8, -10.45]} center distanceFactor={8}><div className="museum-c301">C301</div></Html>
    {Array.from({ length: 4 }, (_, i) => <Box key={i} s={[0.35, 0.08, 1.4]} p={[0, 2.92, -7 + i * 4]} c="#E8D9B8" />)}
  </group>
}

function StoryWorld({ scene }: { scene: number }) {
  const { camera } = useThree()
  const target = useRef(new THREE.Vector3(...SCENES[0].target))
  useFrame((_, dt) => {
    const s = SCENES[scene]
    const p = new THREE.Vector3(...s.camera)
    camera.position.lerp(p, 1 - Math.exp(-2.1 * dt))
    target.current.lerp(new THREE.Vector3(...s.target), 1 - Math.exp(-2.1 * dt))
    camera.lookAt(target.current)
  })
  return <>
    <color attach="background" args={[scene <= 1 ? '#B8C8D1' : scene === 6 ? '#F1D9B5' : '#B9B7AD']} />
    <ambientLight intensity={scene === 6 ? 1.15 : 0.85} />
    <directionalLight position={[6, 12, 7]} intensity={scene === 6 ? 2.2 : 1.7} castShadow />
    {scene <= 1 ? <Exterior scene={scene} /> : scene <= 4 ? <Interior scene={scene} /> : <Corridor />}
    {scene === 4 && <group>
      <Box s={[6, 0.15, 6]} p={[0, -0.15, 0]} c="#565D65" />
      <Box s={[4.2, 2.8, 0.18]} p={[0, 1.4, -2.8]} c="#737F89" />
      <Box s={[0.15, 2.8, 4.2]} p={[-2.1, 1.4, -0.7]} c="#737F89" />
      <Box s={[0.15, 2.8, 4.2]} p={[2.1, 1.4, -0.7]} c="#737F89" />
      <Box s={[4.2, 0.15, 4.2]} p={[0, 2.8, -0.7]} c="#B9C2CA" />
      <LiftDoors scene={scene} />
    </group>}
    {scene === 5 && <LiftDoors scene={scene} />}
    {scene === 6 && <group position={[0, 0, -3]}>
      <Box s={[8.5, 3.1, 0.2]} p={[0, 1.5, -4.5]} c="#F0E6D8" />
      <Box s={[2.3, 2.5, 0.2]} p={[0, 1.25, -4.35]} c="#6A4B37" />
      <Html position={[0, 2.3, -4.2]} center distanceFactor={8}><div className="museum-c301">C301 · HOME</div></Html>
    </group>}
    {scene === 4 ? <group position={[0, 0, -1]} scale={[0.72, 1, 1]}>{PEOPLE.map((p, i) => <FamilyCharacter key={p.id} person={p} scene={scene} index={i} />)}</group> : <group position={[0, 0, scene === 6 ? -5.7 : 2.2]}>{PEOPLE.map((p, i) => <FamilyCharacter key={p.id} person={p} scene={scene} index={i} />)}</group>}
  </>
}

export default function MuseumExperience() {
  const [scene, setScene] = useState(0)
  const current = SCENES[scene]
  return <main className="museum-root">
    <Canvas shadows dpr={[1, 1.7]} camera={{ position: SCENES[0].camera, fov: 48, near: 0.1, far: 120 }}>
      <Suspense fallback={null}><StoryWorld scene={scene} /></Suspense>
    </Canvas>
    <header className="museum-top"><a href="/" className="museum-back">← PEOPLE OF CITY FORK</a><span>MUSEUM OF US <i>·</i> A FAMILY MEMORY</span></header>
    <section className="museum-story">
      <div className="museum-kicker">{current.place}</div>
      <h1>{current.title}</h1>
      <p>{current.copy}</p>
      <div className="museum-progress" aria-label={`Scene ${scene + 1} of 7`}>
        {SCENES.map((s, i) => <button key={s.title} className={i === scene ? 'active' : ''} onClick={() => setScene(i)} aria-label={s.title} title={s.title} />)}
      </div>
      <div className="museum-controls">
        <button className="museum-prev" onClick={() => setScene(s => Math.max(0, s - 1))} disabled={scene === 0}>BACK</button>
        {scene < 6 ? <button className="museum-next" onClick={() => setScene(s => Math.min(6, s + 1))}>CONTINUE <span>→</span></button> : <button className="museum-next" onClick={() => setScene(0)}>REPLAY <span>↻</span></button>}
      </div>
    </section>
    <div className="museum-scene-count">{String(scene + 1).padStart(2, '0')} / 07</div>
  </main>
}
