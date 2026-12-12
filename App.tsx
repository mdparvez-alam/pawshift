/*
 * PawShift – cat shelter volunteer scheduling prototype (Expo, React Native, TypeScript).
 * Requirement traceability (see report, Sections 5 and 7.2). Booking rules live in src/model.ts.
 *  UI01 Profile selector and role note ........ F1  R01
 *  UI02 Weekly coverage counters ................ F2  R02
 *  UI03 Whole week and day buttons .............. F2  R03–R04
 *  UI04 Daily counts and assignment total ....... F2  R02–R03
 *  UI05 All assignments / Suitable for me ....... F3  R08
 *  UI06 Empty result message .................... F3  R09
 *  UI07 Assignment card, time, label, places .... F2  R04–R07
 *  UI08 Open assignment / Back .................. F4/F8 R10, R27
 *  UI09 Task, volunteers and cat information .... F4  R10–R12
 *  UI10 Safety, medication, transport panels .... F4  R12–R14
 *  UI11 Eligibility message, Reserve / review ... F5/F6 R15–R22, R30
 *  UI12 Personal schedule / empty state ......... F7  R26, R31
 *  UI13 Release / confirm / keep buttons ........ F6  R23–R25
 *  UI14 Bottom navigation, shared action style .. F8  R27–R28, R31
 *  UI15 Status bar, headings, text feedback ..... F8  R29–R30
 */
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, StatusBar } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { initialShifts, people, remaining, status, personal, book, cancel, Shift, demoDays, coverage, plan, bookingError } from './src/model';

type Screen = 'planner' | 'detail' | 'schedule';
const palette={navy:'#172554',purple:'#6D28D9',cream:'#FAF7F2',ink:'#22203A',muted:'#52516A',line:'#DDD6E8',red:'#9F1239',green:'#166534',amber:'#92400E'};
const label=(day:string)=>new Date(day+'T12:00:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short'});
// UI14 / R28 Shared action button; minHeight and minWidth 48 give the minimum touch target.
function Action({title,onPress,selected=false,tone='outline'}:{title:string;onPress:()=>void;selected?:boolean;tone?:'outline'|'solid'|'danger'}){
  const filled=selected||tone!=='outline';
  return <Pressable accessibilityRole="button" accessibilityState={{selected}} onPress={onPress} style={({pressed})=>[styles.action,filled&&{backgroundColor:tone==='danger'?palette.red:palette.purple},pressed&&{opacity:.75}]}><Text style={[styles.actionText,filled&&{color:'#fff'}]}>{title}</Text></Pressable>;
}
const Body=({children}:{children:React.ReactNode})=><Text style={styles.body}>{children}</Text>;
const Heading=({children}:{children:React.ReactNode})=><Text accessibilityRole="header" style={styles.heading}>{children}</Text>;
// F1–F8 All three screens: Day planner, Assignment and My schedule (R27).
function Planner(){
  const [shifts,setShifts]=useState(initialShifts);
  const [personId,setPersonId]=useState('S');
  const [screen,setScreen]=useState<Screen>('planner');
  const [previous,setPrevious]=useState<'planner'|'schedule'>('planner');
  const [selected,setSelected]=useState('1');
  const [day,setDay]=useState<string|null>(null);
  const [suitable,setSuitable]=useState(false);
  const [choose,setChoose]=useState(false);
  const [confirm,setConfirm]=useState<string|null>(null);
  const [notice,setNotice]=useState<{text:string;error:boolean}|null>(null);
  const person=people.find(p=>p.id===personId)!;
  const shift=shifts.find(s=>s.id===selected)!;
  // UI05 / R03, R04, R08 Assignments for the chosen day and filter.
  const visible=plan(shifts,day,person,suitable);
  // UI12 / R26 Only the active profile's bookings.
  const mine=personal(shifts,personId);
  // UI02, UI04 / R02 Weekly and daily coverage counts.
  const week=coverage(shifts), daily=coverage(shifts.filter(s=>day===null||s.day===day));
  function go(next:Screen){setScreen(next);setNotice(null);setConfirm(null);setChoose(false);}
  // UI08 / R10 Open an assignment; Back returns to the previous screen.
  function details(id:string){setSelected(id);setPrevious(screen==='schedule'?'schedule':'planner');go('detail');}
  // UI11 / R15–R22, R30 Reserve: model checks eligibility, then a text result is shown.
  function reserve(){const r=book(shifts,selected,person);setShifts(r.shifts);setNotice({text:r.error??'Reservation confirmed.',error:!!r.error});if(!r.error)setScreen('schedule');}
  // UI13 / R24 Release after the user confirmed (the confirmation step is R23).
  function release(id:string){const r=cancel(shifts,id,personId);setShifts(r.shifts);setConfirm(null);setNotice({text:r.error??'Reservation cancelled. Place released.',error:!!r.error});}
  // UI07 / R04–R07 Assignment card: date, start–end, task, text status and places left.
  function tile(s:Shift){const error=bookingError(shifts,s.id,person);const state=status(s);return <View key={s.id} style={styles.tile}>
    <Text style={styles.time}>{label(s.day)} · {s.start}–{s.end}</Text><Heading>{s.task}</Heading>
    <Text style={[styles.body,{fontWeight:'700',color:state==='Full'?palette.muted:state==='Unfilled'?palette.amber:palette.green}]}>{state} · {remaining(s)} places left</Text>
    {person.role!=='coordinator'&&<Text style={[styles.body,{color:error?palette.muted:palette.green}]}>{error?'Not currently bookable':'Suitable for your profile'}</Text>}
    <Action title="Open assignment" onPress={()=>details(s.id)}/></View>;}
  // UI15 / R29 dark-content status bar (the improvement found in phone testing).
  // UI06 / R09 empty-list message, UI10 / R12–R14 note panels, UI13 / R23 'Release this reservation?' confirmation.
  return <SafeAreaView style={styles.safe}><StatusBar barStyle="dark-content" />
    <View style={styles.header}><Text style={styles.brand}>PAWSHIFT / DEMO</Text><Text style={styles.title} accessibilityRole="header">{screen==='planner'?'Day planner':screen==='detail'?'Assignment':'My schedule'}</Text><Text style={styles.brand}>7–13 December 2026</Text></View>
    <ScrollView key={screen} contentContainerStyle={styles.content}>
      {screen==='planner'&&<>
        <View style={styles.panel}><Text style={styles.kicker}>VOLUNTEER PROFILE</Text><Action title={person.name+' · Change profile'} onPress={()=>setChoose(!choose)}/>
          {choose&&people.map(p=><Action key={p.id} title={p.name} selected={p.id===personId} onPress={()=>{setPersonId(p.id);setSuitable(false);setChoose(false);setNotice(null);}}/>)}
          <Body>{person.role==='coordinator'?'Review coverage across the shelter.':person.role==='driver'?'Transport assignments only.':person.medication?'Medication authorized in demo.':'Independent medication not authorized.'}</Body></View>
        <View style={styles.panel}><Heading>Weekly coverage</Heading><View style={styles.stats}>{[['Unfilled',week.unfilled],['Partial',week.partial],['Full',week.full]].map(([t,n])=><View key={t} style={styles.stat}><Text style={styles.number}>{n}</Text><Body>{t}</Body></View>)}</View><Body>{week.assigned} of {week.capacity} volunteer places filled</Body></View>
        <Heading>Choose a day</Heading><View style={styles.days}><Action title="Whole week" selected={day===null} onPress={()=>setDay(null)}/>{demoDays.map(d=><Action key={d} title={label(d)} selected={day===d} onPress={()=>setDay(d)}/>)}</View>
        <View style={styles.panel}><Heading>{day?label(day):'Whole week'}</Heading><Body>{daily.unfilled} unfilled · {daily.partial} partial · {daily.full} full</Body>{person.role!=='coordinator'&&<><Action title="All assignments" selected={!suitable} onPress={()=>setSuitable(false)}/><Action title="Suitable for me" selected={suitable} onPress={()=>setSuitable(true)}/></>}<Body>{visible.length} assignments shown</Body></View>
        {visible.length?visible.map(tile):<View style={styles.panel}><Body>No matching assignments. Try another day or view all assignments.</Body></View>}
      </>}
      {screen==='detail'&&<><Action title="Back" onPress={()=>go(previous)}/><View style={styles.panel}><Text style={styles.time}>{label(shift.day)} · {shift.start}–{shift.end}</Text><Heading>{shift.task}</Heading><Body>{status(shift)} · {remaining(shift)} places left</Body><Heading>What to do</Heading><Body>{shift.description}</Body><Heading>Assigned volunteers</Heading><Body>{shift.assigned.map(id=>people.find(p=>p.id===id)?.name??id).join(', ')||'None yet'}</Body>{shift.cats.length>0&&<><Heading>Cats</Heading><Body>{shift.cats.join(', ')}</Body></>}{shift.care&&<><Heading>Care instructions</Heading><Body>{shift.care}</Body></>}
      {shift.safety&&<View style={styles.warning}><Heading>Safety note</Heading><Body>{shift.safety}</Body></View>}{shift.medication&&<View style={styles.warning}><Heading>Medication note</Heading><Body>{shift.medication}</Body><Body>{person.medication?'Authorized (demo)':'Independent medication authorization required.'}</Body></View>}
      {shift.trip&&<View style={styles.warning}><Heading>Transport checklist</Heading><Body>Cat: {shift.trip.cat}</Body><Body>Departure: {shift.trip.departure}</Body><Body>Clinic: {shift.trip.clinic}</Body><Body>Carrier: {shift.trip.carrier}</Body></View>}
      {person.role==='coordinator'?<Body>Review mode. Switch to a volunteer to reserve a shift.</Body>:<><Heading>Booking eligibility</Heading><Body>{bookingError(shifts,shift.id,person)??'You can reserve this assignment.'}</Body><Action title="Reserve shift" tone="solid" onPress={reserve}/></>}</View></>}
      {notice&&<Text accessibilityLiveRegion="polite" style={[styles.notice,{color:notice.error?palette.red:palette.green}]}>{notice.text}</Text>}
      {screen==='schedule'&&<><Heading>{person.name}</Heading><Body>{mine.length} reserved assignments in the demo week</Body>{mine.length===0&&<View style={styles.panel}><Body>No reservations yet.</Body><Action title="Find assignments" onPress={()=>go('planner')}/></View>}{mine.map(s=><View style={styles.tile} key={s.id}><Text style={styles.time}>{label(s.day)} · {s.start}–{s.end}</Text><Heading>{s.task}</Heading><Body>Reserved</Body><Action title="Open assignment" onPress={()=>details(s.id)}/>{confirm===s.id?<><Body>Release this reservation?</Body><Action title="Yes, release shift" tone="danger" onPress={()=>release(s.id)}/><Action title="Keep reservation" onPress={()=>setConfirm(null)}/></>:<Action title="Release shift" onPress={()=>setConfirm(s.id)}/>}</View>)}</>}
    </ScrollView><View style={styles.nav}><View style={styles.navItem}><Action title="Day planner" selected={screen==='planner'} onPress={()=>go('planner')}/></View><View style={styles.navItem}><Action title="My schedule" selected={screen==='schedule'} onPress={()=>go('schedule')}/></View></View>
  </SafeAreaView>;
}
export default function App(){return <SafeAreaProvider><Planner/></SafeAreaProvider>}
const styles=StyleSheet.create({safe:{flex:1,backgroundColor:palette.cream},header:{backgroundColor:palette.navy,padding:16,gap:5},brand:{color:'#FFFFFF',fontSize:16},title:{color:'#FFFFFF',fontSize:28,fontWeight:'800'},content:{padding:16,gap:14,paddingBottom:24},panel:{backgroundColor:'#FFFFFF',borderRadius:18,padding:16,gap:10,borderWidth:1,borderColor:palette.line},tile:{backgroundColor:'#FFFFFF',borderRadius:14,padding:16,gap:9,borderLeftWidth:5,borderLeftColor:palette.purple},body:{fontSize:16,color:palette.ink},heading:{fontSize:21,fontWeight:'700',color:palette.navy},time:{fontSize:16,color:palette.muted,fontWeight:'600'},kicker:{fontSize:16,color:palette.muted,fontWeight:'700'},stats:{flexDirection:'row',flexWrap:'wrap',gap:10},stat:{flexGrow:1,minWidth:74,padding:10,borderRadius:12,backgroundColor:'#F3E8FF'},number:{fontSize:27,fontWeight:'800',color:palette.purple},days:{flexDirection:'row',flexWrap:'wrap',gap:8},action:{minHeight:48,minWidth:48,paddingHorizontal:12,paddingVertical:10,justifyContent:'center',alignItems:'center',borderWidth:1,borderColor:palette.purple,borderRadius:12,backgroundColor:'#FFFFFF'},actionText:{fontSize:16,fontWeight:'700',color:palette.purple,textAlign:'center'},warning:{backgroundColor:'#FFF1D6',padding:12,borderRadius:10,gap:6},notice:{backgroundColor:'#FFFFFF',padding:12,borderRadius:10,fontSize:16,fontWeight:'700'},nav:{flexDirection:'row',padding:10,gap:8,backgroundColor:'#FFFFFF',borderTopWidth:1,borderColor:palette.line},navItem:{flex:1}});
