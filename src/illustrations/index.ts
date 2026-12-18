import type { ComponentType } from 'react';
import * as T from './plates/trunk';
import * as U from './plates/upper';
import * as Lo from './plates/lower';
import * as Hd from './plates/head';

/** Positioning plates for each incidence, in display order. */
export const plates: Record<string, ComponentType[]> = {
  'chest-pa': [T.ChestPASide, T.ChestPABack],
  'chest-lat': [T.ChestLatFront, T.ChestLatTube],
  'chest-ap-bed': [T.ChestBedSide],
  'abdomen-ap': [T.AbdoSupineSide, T.AbdoSupineTube],
  'abdomen-erect': [T.AbdoErectSide, T.AbdoErectTube],
  'hand-pa': [U.HandPATop, U.HandSeated],
  'hand-oblique': [U.HandObliqueTop, U.HandObliqueSection],
  'wrist-pa': [U.WristPATop, U.WristSeated],
  'wrist-lat': [U.WristLatTop, U.WristLatSection],
  'wrist-scaphoid': [U.ScaphoidTop, U.ScaphoidSeated],
  'forearm-ap': [U.ForearmAPTop, U.ArmSeated],
  'forearm-lat': [U.ForearmLatTop, U.WristSeated],
  'elbow-ap': [U.ElbowAPTop, U.ArmSeated],
  'elbow-lat': [U.ElbowLatTop, U.WristSeated],
  'shoulder-ap': [U.ShoulderAPTop, U.ShoulderGrashey],
  'shoulder-y': [U.ShoulderYSection, U.ShoulderYImage],
  'clavicle-ap': [U.ClavicleTop, U.ClavicleSide],
  'foot-dp': [Lo.FootDPTop, Lo.FootFlatScene],
  'foot-oblique': [Lo.FootObliqueTop, Lo.FootObliqueSection],
  'foot-lat': [Lo.FootLatTop],
  'calcaneus-axial': [Lo.CalcaneusScene],
  'ankle-ap': [Lo.AnkleAPTop, Lo.AnkleMortiseView],
  'ankle-lat': [Lo.AnkleLatTop],
  'knee-ap': [Lo.KneeAPTop],
  'knee-lat': [Lo.KneeLatTop],
  'knee-skyline': [Lo.SkylineScene],
  'knee-schuss': [Lo.SchussScene],
  'pelvis-ap': [Lo.PelvisAPTop, Lo.FeetRotationView],
  'hip-ap': [Lo.HipAPTop, Lo.FeetRotationView],
  'hip-lauenstein': [Lo.LauensteinTop],
  'hip-lequesne': [Lo.LequesneSection],
  'cspine-ap': [Hd.CSpineAPSide],
  'cspine-lat': [Hd.CSpineLatTop],
  'cspine-odontoid': [Hd.OdontoidSide],
  'lspine-ap': [T.LSpineAPSide, T.LSpineAPTube],
  'lspine-lat': [T.LSpineLatTube],
  'skull-pa': [Hd.SkullPASide],
  'skull-lat': [Hd.SkullLatTop],
  'sinus-blondeau': [Hd.BlondeauSide],
  'skull-hirtz': [Hd.HirtzSide]
};
