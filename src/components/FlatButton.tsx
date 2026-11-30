import { AntDesign } from '@expo/vector-icons';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';

interface FlatButtonProps {
  title: string;
  onPress: () => void;
  iconName?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
  disabled?: boolean;
}

export function FlatButton({
  title,
  onPress,
  iconName,
  style,
  disabled = false,
}: FlatButtonProps) {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        disabled && styles.buttonDisabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.65}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      {iconName && (
        <AntDesign 
          name="plus" 
          size={35} 
          color="#111827" 
          style={styles.icon}
        />
      )}
      <Text style={styles.label}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: 24,
    bottom: 70,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#4ab82e',
    alignItems: 'center',
    justifyContent: 'center',
    // Sombra no iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    // Sombra no Android
    elevation: 6,    
  },
  icon: {
    /*marginRight: 6,*/
    top: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  buttonDisabled: {
    opacity: 0.45,
  },
});