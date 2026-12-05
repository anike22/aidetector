/**
 * Website integration rehearsal ONLY, not imported by public pages.
 * Enhanced route is deliberately unavailable until calibrated, approved
 * server execution and durable delivery verification exist.
 * Existing mode selection is preserved. No provider call, credit mutation,
 * feature-flag write, or automatic fallback can occur in this boundary.
 */
export const WEBSITE_BOUNDARY_VERSION='website-integration-boundary-lab-v1';
export const BASELINE_COMMIT='461e78d6009d3a5b1d0ff2b5c52221b85e112486';
type Surface='homepage'|'detector'|'embed';
type Mode='balanced'|'high_sensitivity';
type Intent='original'|'enhanced';
type Ticket=Readonly<{revision:number;surface:Surface;intent:'original';modes:readonly Mode[]}>;
type Observation=Readonly<{mode:Mode;origin:'original';revision:number}>;
const knownSurfaces=new Set(['homepage','detector','embed']);
const modesFor=(surface:Surface):readonly Mode[]=>surface==='embed'?['balanced']:['balanced','high_sensitivity'];
/** The UI can use this pattern to reject stale async completions. This
 * rehearsal does not authenticate a server response or authorize a charge.
 * Keep one boundary per UI instance; not a global production kill switch.
 */
export class WebsiteBoundaryRehearsal {
  private revision=0;
  private current:Ticket|null=null;
  private completed=new Set<Mode>();
  private rollback=false;
  begin(surface:Surface,intent:Intent){
    this.invalidate();
    if(!knownSurfaces.has(surface)||!['original','enhanced'].includes(intent))
      return {status:'blocked' as const,reason:'invalid_intent',score:null,verdict:null};
    if(intent==='enhanced')return {status:'blocked' as const,
      reason:this.rollback?'enhanced_emergency_stop':'enhanced_not_release_authorized',
      score:null,verdict:null};
    const ticket:Ticket=Object.freeze({revision:this.revision,surface,intent:'original',modes:Object.freeze([...modesFor(surface)])});
    this.current=ticket;
    return {status:'original_path_only' as const,ticket};
  }
  invalidate(){this.revision++;this.current=null;this.completed.clear();}
  activateRollback(){this.rollback=true;this.invalidate();}
  // Never accept a response from another submission, mode or origin.
  // This validates only a UI routing envelope; not score or billing integrity.
  accept(ticket:Ticket,observation:Observation){
    if(!this.current||ticket!==this.current||observation?.revision!==ticket.revision||
       observation.origin!=='original'||!ticket.modes.includes(observation.mode)||
       this.completed.has(observation.mode))return false;
    this.completed.add(observation.mode);
    return true;
  }
  // A new explicit retry is a new submission: not a new provider call and
  // not a credit reservation. Actual retry billing remains a server concern.
  snapshot(){return {version:WEBSITE_BOUNDARY_VERSION,revision:this.revision,
    rollback:this.rollback,enhancedAvailable:false,productionAuthorized:false,
    activeSurface:this.current?.surface??null,completedModes:[...this.completed]};}
}
