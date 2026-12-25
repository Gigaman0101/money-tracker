import { IsEmail, IsNotEmpty, IsString, IsStrongPassword } from "class-validator";

export class RegisterDto {
  @IsString()
  @IsEmail()
  email: string;

  @IsString({})
  @IsStrongPassword(
    { minLength: 6 }, 
    { message: "รหัสผ่านต้องมีอย่างน้อย 6 ตัว มีตัวพิมพ์ใหญ่ เล็ก ตัวเลข และสัญลักษณ์" }
  )
  @IsNotEmpty()
  password: string;

  @IsString()
  @IsNotEmpty()
  name: string

  @IsString()
  @IsNotEmpty()
  houseName: string
}