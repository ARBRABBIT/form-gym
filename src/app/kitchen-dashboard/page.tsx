import type {Metadata} from 'next';
import KitchenHelpdesk from '@/components/kitchen-helpdesk';
import '../kitchen/kitchen-console.css';
import '../kitchen/kitchen-orders.css';
import './kitchen-dashboard.css';
export const metadata:Metadata={title:'Form — Kitchen helpdesk',description:'Review meal orders and approve them for kitchen preparation.',robots:{index:false,follow:false}};
export default function KitchenDashboardPage(){return <KitchenHelpdesk/>;}
