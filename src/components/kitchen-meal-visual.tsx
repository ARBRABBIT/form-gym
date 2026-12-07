import type {CSSProperties} from 'react';
import {Food} from './icons';
const illustratedMeals=[
 'Breakfast protein bowl','Paneer & quinoa bowl','Grilled chicken bowl','Roasted vegetable wrap',
 'Banana & oat smoothie','Dal & rice plate','Eggs on toast','Yogurt & fruit cup',
];
const sampleAliases:Record<string,string>={
 'Protein breakfast bowl':'Breakfast protein bowl','Paneer & quinoa lunch':'Paneer & quinoa bowl',
 'Chicken & rice bowl':'Grilled chicken bowl','Post-workout smoothie':'Banana & oat smoothie',
 'Lentil & rice lunch':'Dal & rice plate','Egg & toast breakfast':'Eggs on toast','Yogurt & fruit snack':'Yogurt & fruit cup',
};
function illustrationIndex(name:string){return illustratedMeals.indexOf(sampleAliases[name]||name);}
export function hasKitchenIllustration(name:string,sample:boolean){return sample&&illustrationIndex(name)>=0;}
export default function KitchenMealVisual({name,sample=false,className='',decorative=false}:{name:string;sample?:boolean;className?:string;decorative?:boolean}){
 const index=sample?illustrationIndex(name):-1;
 const style:CSSProperties|undefined=index>=0?{backgroundImage:'url(/images/kitchen/sample-menu-illustrations.png)',backgroundPosition:`${index%4*100/3}% ${index<4?0:100}%`}:undefined;
 return <div className={`kitchen-meal-visual ${index>=0?'has-illustration':'is-placeholder'} ${className}`} style={style} role={decorative?undefined:'img'} aria-hidden={decorative||undefined} aria-label={decorative?undefined:index>=0?`Sample illustration of ${name}`:'Meal image not supplied'}>{index<0&&<Food size={48}/>}</div>;
}
