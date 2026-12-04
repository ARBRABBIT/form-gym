import type {Metadata} from 'next';
import KitchenWorkspace from '@/components/kitchen-workspace';
export const metadata:Metadata={title:'Form — Kitchen',description:'Trainer-planned meals, prepared by your gym kitchen.',robots:{index:false,follow:false}};
export default function KitchenPage(){return <KitchenWorkspace/>;}
