import { describe,it,expect } from 'vitest';
import { freshRun,act,step,grant,gesture } from './runner';
describe('runner rules',()=>{
 it('keeps steering within three lanes',()=>{const s=freshRun('running');for(let i=0;i<5;i++)act(s,'left');expect(s.lane).toBe(-1);for(let i=0;i<8;i++)act(s,'right');expect(s.lane).toBe(1);});
 it('maps all four swipes',()=>{expect(gesture(-80,3)).toBe('left');expect(gesture(80,3)).toBe('right');expect(gesture(3,-80)).toBe('jump');expect(gesture(3,80)).toBe('slide');});
 it('jumps over logs and slides under gates',()=>{for(const kind of ['log','gate'] as const){const s=freshRun('running');s.items=[{id:1,lane:0,z:1,kind,taken:false}];s.nextRow=1000;if(kind==='log'){s.y=1.2;}else act(s,'slide');step(s,.05);expect(s.danger).toBe(0);}});
 it('two close mistakes trigger a non-graphic capture',()=>{const s=freshRun('running');s.items=[{id:1,lane:0,z:.5,kind:'stone',taken:false}];step(s,.05);expect(s.phase).toBe('running');s.invincible=0;s.items=[{id:2,lane:0,z:s.distance+.5,kind:'cart',taken:false}];step(s,.05);expect(s.phase).toBe('caught');});
 it('shield prevents a hit and bonus grants 25 coins',()=>{const s=freshRun('running');grant(s,'shield');s.items=[{id:1,lane:0,z:.5,kind:'stone',taken:false}];step(s,.05);expect(s.danger).toBe(0);expect(s.power).toBeNull();grant(s,'bonus');expect(s.coins).toBe(25);});
 it('magnet collects coins from other lanes and expires',()=>{const s=freshRun('running');grant(s,'magnet');s.items=[{id:1,lane:1,z:.5,kind:'coin',taken:false}];step(s,.05);expect(s.coins).toBe(1);s.powerTime=.01;step(s,.05);expect(s.power).toBeNull();});
 it('pause freezes distance and intro transitions cleanly',()=>{const s=freshRun('paused');step(s,.05);expect(s.distance).toBe(0);s.phase='intro';s.time=8.99;step(s,.05);expect(s.phase).toBe('running');expect(s.time).toBe(0);});
 it('rows always leave open lanes and maintain reaction time',()=>{const s=freshRun('running');step(s,.05,()=>.5);const obstacles=s.items.filter(i=>i.kind!=='coin'&&i.kind!=='gift');expect(obstacles[0]?.z).toBeGreaterThan(30);expect(new Set(obstacles.filter(i=>i.z===35).map(i=>i.lane)).size).toBe(1);});
});
