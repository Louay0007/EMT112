import { IsString, IsOptional, MaxLength, IsUrl, IsArray, ValidateIf } from 'class-validator';

export class OrganizerUpdateProfileDto {
  @IsString()
  @IsOptional()
  @MaxLength(100)
  name?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  bio?: string;

  @IsString()
  @IsOptional()
  organization?: string;

  @IsString()
  @IsOptional()
  title?: string;

  @ValidateIf((o) => o.logoUrl !== undefined && o.logoUrl !== '')
  @IsUrl({}, { message: 'Logo URL must be a valid URL' })
  @IsOptional()
  logoUrl?: string;

  @ValidateIf((o) => o.bannerUrl !== undefined && o.bannerUrl !== '')
  @IsUrl({}, { message: 'Banner URL must be a valid URL' })
  @IsOptional()
  bannerUrl?: string;

  @IsArray()
  @IsOptional()
  achievements?: string[];

  @ValidateIf((o) => o.facebookLink !== undefined && o.facebookLink !== '')
  @IsUrl({}, { message: 'Facebook link must be a valid URL' })
  @IsOptional()
  facebookLink?: string;

  @ValidateIf((o) => o.instagramLink !== undefined && o.instagramLink !== '')
  @IsUrl({}, { message: 'Instagram link must be a valid URL' })
  @IsOptional()
  instagramLink?: string;

  @ValidateIf((o) => o.websiteLink !== undefined && o.websiteLink !== '')
  @IsUrl({}, { message: 'Website link must be a valid URL' })
  @IsOptional()
  websiteLink?: string;

  @IsString()
  @IsOptional()
  location?: string;

  @IsString()
  @IsOptional()
  mobilePhone?: string;
}
