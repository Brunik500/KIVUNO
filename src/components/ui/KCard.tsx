import {View,StyleSheet,type ViewProps} from 'react-native';
import {colors,radius,spacing} from '@/theme/tokens';
export function KCard({style,...props}:ViewProps){return <View style={[styles.card,style]} {...props}/>};
const styles=StyleSheet.create({card:{backgroundColor:colors.surface,borderRadius:radius.cardLarge,borderWidth:1,borderColor:colors.border,padding:spacing.md}});
