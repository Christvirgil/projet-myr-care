import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors } from '../theme';

export type IconName = React.ComponentProps<typeof Ionicons>['name'];

type Props = {
  name: IconName;
  size?: number;
  color?: string;
};

export default function Icon({ name, size = 22, color = colors.brown }: Props) {
  return <Ionicons name={name} size={size} color={color} />;
}
