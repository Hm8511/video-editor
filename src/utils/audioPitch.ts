/**
 * Web Audio API Engine for real-time Voice Pitch Shifting, Echo, and Audio Mixing.
 */

export class VideoAudioEngine {
  private audioCtx: AudioContext | null = null;
  private videoSourceNode: MediaElementAudioSourceNode | null = null;
  private musicSourceNode: MediaElementAudioSourceNode | null = null;
  
  private videoGainNode: GainNode | null = null;
  private musicGainNode: GainNode | null = null;
  
  private delayNode: DelayNode | null = null;
  private feedbackNode: GainNode | null = null;
  
  private pitchFilterLow: BiquadFilterNode | null = null;
  private pitchFilterHigh: BiquadFilterNode | null = null;
  
  public destinationStreamNode: MediaStreamAudioDestinationNode | null = null;

  private isInit = false;

  public init(videoElement: HTMLVideoElement, musicElement?: HTMLAudioElement | null) {
    if (this.isInit) return;

    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxClass) return;

      this.audioCtx = new AudioCtxClass();
      this.destinationStreamNode = this.audioCtx.createMediaStreamDestination();

      // Video Audio Source
      this.videoSourceNode = this.audioCtx.createMediaElementSource(videoElement);
      this.videoGainNode = this.audioCtx.createGain();

      // Echo Nodes
      this.delayNode = this.audioCtx.createDelay();
      this.delayNode.delayTime.value = 0.2;
      this.feedbackNode = this.audioCtx.createGain();
      this.feedbackNode.gain.value = 0.3;

      // Pitch Equalizer Filters
      this.pitchFilterLow = this.audioCtx.createBiquadFilter();
      this.pitchFilterLow.type = 'lowshelf';
      this.pitchFilterLow.frequency.value = 320;

      this.pitchFilterHigh = this.audioCtx.createBiquadFilter();
      this.pitchFilterHigh.type = 'highshelf';
      this.pitchFilterHigh.frequency.value = 3200;

      // Connect Video Pipeline
      this.videoSourceNode.connect(this.pitchFilterLow);
      this.pitchFilterLow.connect(this.pitchFilterHigh);
      this.pitchFilterHigh.connect(this.videoGainNode);

      // Feedback Loop for Echo
      this.videoGainNode.connect(this.delayNode);
      this.delayNode.connect(this.feedbackNode);
      this.feedbackNode.connect(this.delayNode);
      this.delayNode.connect(this.audioCtx.destination);
      if (this.destinationStreamNode) {
        this.delayNode.connect(this.destinationStreamNode);
      }

      // Connect Main Video Output
      this.videoGainNode.connect(this.audioCtx.destination);
      if (this.destinationStreamNode) {
        this.videoGainNode.connect(this.destinationStreamNode);
      }

      // Music Audio Source if present
      if (musicElement) {
        this.musicSourceNode = this.audioCtx.createMediaElementSource(musicElement);
        this.musicGainNode = this.audioCtx.createGain();
        this.musicSourceNode.connect(this.musicGainNode);
        this.musicGainNode.connect(this.audioCtx.destination);
        if (this.destinationStreamNode) {
          this.musicGainNode.connect(this.destinationStreamNode);
        }
      }

      this.isInit = true;
    } catch (err) {
      console.warn("AudioContext setup warning:", err);
    }
  }

  public resume() {
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  public setVideoPitch(semitones: number, videoElement: HTMLVideoElement) {
    if (!videoElement) return;

    // Utilize HTML5 preservesPitch & playbackRate for realistic pitch shift
    if (semitones === 0) {
      videoElement.preservesPitch = true;
      videoElement.playbackRate = 1.0;
    } else {
      // Calculate rate corresponding to semitones: rate = 2^(semitones / 12)
      const pitchRatio = Math.pow(2, semitones / 12);
      videoElement.preservesPitch = false; // pitch follows playback speed
      
      // Update filter equalizers to complement pitch shift
      if (this.pitchFilterLow && this.pitchFilterHigh) {
        if (semitones > 0) {
          // Sharp / High Pitch: boost high frequencies
          this.pitchFilterHigh.gain.value = Math.min(semitones * 2, 12);
          this.pitchFilterLow.gain.value = -Math.min(semitones * 1.5, 8);
        } else {
          // Deep Pitch: boost low frequencies
          this.pitchFilterLow.gain.value = Math.min(Math.abs(semitones) * 2.5, 14);
          this.pitchFilterHigh.gain.value = -Math.min(Math.abs(semitones) * 1.5, 8);
        }
      }
    }
  }

  public setEcho(delaySec: number, feedback: number) {
    if (this.delayNode && this.feedbackNode) {
      this.delayNode.delayTime.value = Math.max(0.01, delaySec);
      this.feedbackNode.gain.value = Math.min(0.8, Math.max(0, feedback));
    }
  }

  public setVideoVolume(vol: number) {
    if (this.videoGainNode) {
      this.videoGainNode.gain.value = vol;
    }
  }

  public setMusicVolume(vol: number) {
    if (this.musicGainNode) {
      this.musicGainNode.gain.value = vol;
    }
  }
}
