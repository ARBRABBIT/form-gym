"use client";
import type {ScreenProps} from './journal-app';
import {useMemberKitchen} from './use-member-kitchen';
import {PageHeading} from './ui';
import KitchenOrdersView from './kitchen-orders-view';
export default function MemberKitchenOrdersPage(p:ScreenProps){const kitchen=useMemberKitchen(p.trainerScope||'sample-member',p.data.profile.Name||'Member');return <div className="studio-flows"><PageHeading title="Your kitchen orders" description="Preparation, pickup days and complete order history." backLabel="Back to Food" back={()=>p.navigate('nutrition')}/>{kitchen.error&&<p role="alert">{kitchen.error}</p>}<KitchenOrdersView hideHeading query={kitchen.query} ready={kitchen.ready} onCancel={kitchen.cancel}/></div>;}
