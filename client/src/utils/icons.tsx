import AirplaneTicketOutlinedIcon from '@mui/icons-material/AirplaneTicketOutlined';
import BeachAccessOutlinedIcon from '@mui/icons-material/BeachAccessOutlined';
import CardTravelOutlinedIcon from '@mui/icons-material/CardTravelOutlined';
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import FlightTakeoffIcon from '@mui/icons-material/FlightTakeoff';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined';
import HotelOutlinedIcon from '@mui/icons-material/HotelOutlined';
import LuggageOutlinedIcon from '@mui/icons-material/LuggageOutlined';
import MapOutlinedIcon from '@mui/icons-material/MapOutlined';
import PublicIcon from '@mui/icons-material/Public';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import SellOutlinedIcon from '@mui/icons-material/SellOutlined';
import StarBorderOutlinedIcon from '@mui/icons-material/StarBorderOutlined';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import TravelExploreIcon from '@mui/icons-material/TravelExplore';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import type { SvgIconProps } from '@mui/material';
import type { ComponentType } from 'react';

/** Icons the admin can choose for "Why choose us" items. Stored by name. */
export const featureIcons: Record<string, ComponentType<SvgIconProps>> = {
  TravelExplore: TravelExploreIcon,
  Groups: GroupsOutlinedIcon,
  Public: PublicIcon,
  Sell: SellOutlinedIcon,
  DirectionsCar: DirectionsCarOutlinedIcon,
  Hotel: HotelOutlinedIcon,
  SupportAgent: SupportAgentOutlinedIcon,
  Tune: TuneOutlinedIcon,
  Handshake: HandshakeOutlinedIcon,
  FlightTakeoff: FlightTakeoffIcon,
  AirplaneTicket: AirplaneTicketOutlinedIcon,
  Luggage: LuggageOutlinedIcon,
  CardTravel: CardTravelOutlinedIcon,
  BeachAccess: BeachAccessOutlinedIcon,
  Map: MapOutlinedIcon,
  Security: SecurityOutlinedIcon,
  Verified: VerifiedOutlinedIcon,
  EmojiEvents: EmojiEventsOutlinedIcon,
  Star: StarBorderOutlinedIcon,
};

export function FeatureIcon({ name, ...props }: { name: string } & SvgIconProps) {
  const Icon = featureIcons[name] ?? StarBorderOutlinedIcon;
  return <Icon {...props} />;
}
